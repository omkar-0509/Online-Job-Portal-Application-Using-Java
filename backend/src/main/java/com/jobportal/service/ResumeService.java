package com.jobportal.service;

import com.jobportal.config.FileStorageProperties;
import com.jobportal.dto.response.ResumeResponse;
import com.jobportal.entity.JobApplication;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.Resume;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.FileStorageException;
import com.jobportal.exception.ForbiddenException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.ResumeRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class ResumeService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "doc", "docx");

    private final ResumeRepository resumeRepository;
    private final JobSeekerProfileService jobSeekerProfileService;
    private final EmployerProfileService employerProfileService;
    private final JobApplicationRepository jobApplicationRepository;
    private final Path uploadRoot;

    public ResumeService(
            ResumeRepository resumeRepository,
            JobSeekerProfileService jobSeekerProfileService,
            EmployerProfileService employerProfileService,
            JobApplicationRepository jobApplicationRepository,
            FileStorageProperties fileStorageProperties
    ) {
        this.resumeRepository = resumeRepository;
        this.jobSeekerProfileService = jobSeekerProfileService;
        this.employerProfileService = employerProfileService;
        this.jobApplicationRepository = jobApplicationRepository;
        this.uploadRoot = Paths.get(fileStorageProperties.resumeDir()).toAbsolutePath().normalize();
    }

    @Transactional
    public ResumeResponse uploadResume(Long userId, String title, MultipartFile file, boolean primary) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Resume file must not be empty");
        }

        String rawFilename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "resume.pdf";
        String originalFilename = Paths.get(StringUtils.cleanPath(rawFilename)).getFileName().toString()
                .replaceAll("[\\r\\n\"\\\\]", "_");
        String extension = getExtension(originalFilename);
        String contentType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";

        if (!ALLOWED_EXTENSIONS.contains(extension) || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new BadRequestException("Only PDF, DOC, and DOCX resume files are supported");
        }

        JobSeekerProfile profile = jobSeekerProfileService.findProfileByUserId(userId);
        List<Resume> existingResumes = resumeRepository.findByJobSeekerIdOrderByPrimaryDescCreatedAtDesc(profile.getId());
        boolean makePrimary = primary || existingResumes.isEmpty();

        if (makePrimary) {
            clearExistingPrimary(existingResumes);
        }

        String storedFileName = UUID.randomUUID() + "." + extension;
        Path targetPath = uploadRoot.resolve(storedFileName).normalize();
        if (!targetPath.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid resume file path");
        }

        try {
            Files.createDirectories(uploadRoot);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetPath, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new FileStorageException("Failed to store resume file", ex);
        }

        Resume resume = new Resume();
        resume.setJobSeeker(profile);
        resume.setTitle(title != null && !title.isBlank() ? title.trim() : originalFilename);
        resume.setFileName(originalFilename);
        resume.setStoredFileName(storedFileName);
        resume.setFilePath(targetPath.toString());
        resume.setContentType(contentType);
        resume.setFileSize(file.getSize());
        resume.setPrimary(makePrimary);

        return ResumeResponse.from(resumeRepository.save(resume));
    }

    @Transactional(readOnly = true)
    public List<ResumeResponse> getMyResumes(Long userId) {
        JobSeekerProfile profile = jobSeekerProfileService.findProfileByUserId(userId);
        return resumeRepository.findByJobSeekerIdOrderByPrimaryDescCreatedAtDesc(profile.getId())
                .stream()
                .map(ResumeResponse::from)
                .toList();
    }

    @Transactional
    public ResumeResponse setPrimaryResume(Long userId, Long resumeId) {
        JobSeekerProfile profile = jobSeekerProfileService.findProfileByUserId(userId);
        Resume target = resumeRepository.findByIdAndJobSeekerId(resumeId, profile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        List<Resume> allResumes = resumeRepository.findByJobSeekerIdOrderByPrimaryDescCreatedAtDesc(profile.getId());
        clearExistingPrimary(allResumes);

        target.setPrimary(true);
        return ResumeResponse.from(resumeRepository.save(target));
    }

    @Transactional(readOnly = true)
    public DownloadedResume downloadMyResume(Long userId, Long resumeId) {
        JobSeekerProfile profile = jobSeekerProfileService.findProfileByUserId(userId);
        Resume resume = resumeRepository.findByIdAndJobSeekerId(resumeId, profile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        return loadResumeFile(resume);
    }

    @Transactional(readOnly = true)
    public DownloadedResume downloadApplicantResume(Long employerUserId, Long applicationId) {
        Long employerProfileId = employerProfileService.findProfileByUserId(employerUserId).getId();
        JobApplication application = jobApplicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getJob().getEmployer().getId().equals(employerProfileId)) {
            throw new ForbiddenException("You do not have permission to access this applicant's resume");
        }
        if (application.getResume() == null) {
            throw new ResourceNotFoundException("No resume was attached to this application");
        }
        return loadResumeFile(application.getResume());
    }

    @Transactional
    public void deleteResume(Long userId, Long resumeId) {
        JobSeekerProfile profile = jobSeekerProfileService.findProfileByUserId(userId);
        Resume resume = resumeRepository.findByIdAndJobSeekerId(resumeId, profile.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));

        Path filePath = Paths.get(resume.getFilePath()).toAbsolutePath().normalize();
        resumeRepository.delete(resume);

        try {
            if (filePath.startsWith(uploadRoot)) {
                Files.deleteIfExists(filePath);
            }
        } catch (IOException ignored) {
            // File cleanup failure should not prevent database metadata deletion
        }
    }

    private void clearExistingPrimary(List<Resume> resumes) {
        for (Resume existing : resumes) {
            if (existing.isPrimary()) {
                existing.setPrimary(false);
            }
        }
        resumeRepository.saveAll(resumes);
    }

    private DownloadedResume loadResumeFile(Resume resume) {
        try {
            Path path = Paths.get(resume.getFilePath()).toAbsolutePath().normalize();
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Resume file not found on storage");
            }
            return new DownloadedResume(resume.getFileName(), resume.getContentType(), resource);
        } catch (MalformedURLException ex) {
            throw new FileStorageException("Invalid resume storage path", ex);
        }
    }

    private String getExtension(String filename) {
        int dotIndex = filename.lastIndexOf('.');
        if (dotIndex < 0 || dotIndex == filename.length() - 1) {
            return "";
        }
        return filename.substring(dotIndex + 1).toLowerCase();
    }

    public record DownloadedResume(String fileName, String contentType, Resource resource) {
    }
}
