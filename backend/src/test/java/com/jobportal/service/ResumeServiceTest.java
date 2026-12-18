package com.jobportal.service;

import com.jobportal.config.FileStorageProperties;
import com.jobportal.dto.response.ResumeResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobApplication;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.Resume;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.ForbiddenException;
import com.jobportal.repository.JobApplicationRepository;
import com.jobportal.repository.ResumeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResumeServiceTest {

    @TempDir
    Path tempDir;

    @Mock
    private ResumeRepository resumeRepository;
    @Mock
    private JobSeekerProfileService jobSeekerProfileService;
    @Mock
    private EmployerProfileService employerProfileService;
    @Mock
    private JobApplicationRepository jobApplicationRepository;

    private ResumeService resumeService;
    private JobSeekerProfile seeker;

    @BeforeEach
    void setUp() {
        resumeService = new ResumeService(
                resumeRepository,
                jobSeekerProfileService,
                employerProfileService,
                jobApplicationRepository,
                new FileStorageProperties(tempDir.toString())
        );
        seeker = new JobSeekerProfile();
        seeker.setId(10L);
    }

    @Test
    void uploadResume_validPdfStoresFileAndMarksFirstAsPrimary() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "cv.pdf", "application/pdf", "%PDF-1.4 dummy".getBytes()
        );
        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(resumeRepository.findByJobSeekerIdOrderByPrimaryDescCreatedAtDesc(10L)).thenReturn(List.of());
        when(resumeRepository.save(any(Resume.class))).thenAnswer(inv -> {
            Resume r = inv.getArgument(0);
            r.setId(5L);
            return r;
        });

        ResumeResponse response = resumeService.uploadResume(1L, "Main CV", file, false);

        assertThat(response.id()).isEqualTo(5L);
        assertThat(response.primary()).isTrue();
        assertThat(response.fileName()).isEqualTo("cv.pdf");
    }

    @Test
    void uploadResume_rejectsEmptyOrUnsupportedFile() {
        MockMultipartFile empty = new MockMultipartFile("file", "cv.pdf", "application/pdf", new byte[0]);
        MockMultipartFile text = new MockMultipartFile("file", "notes.txt", "text/plain", "hello".getBytes());

        assertThatThrownBy(() -> resumeService.uploadResume(1L, "Empty", empty, false))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> resumeService.uploadResume(1L, "Text", text, false))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void downloadApplicantResume_enforcesEmployerOwnership() throws Exception {
        Path stored = tempDir.resolve("stored.pdf");
        Files.writeString(stored, "%PDF-1.4 content");

        Resume resume = new Resume();
        resume.setId(5L);
        resume.setFileName("candidate.pdf");
        resume.setContentType("application/pdf");
        resume.setFilePath(stored.toString());

        EmployerProfile owner = new EmployerProfile();
        owner.setId(100L);
        EmployerProfile stranger = new EmployerProfile();
        stranger.setId(200L);

        Job job = new Job();
        job.setEmployer(owner);

        JobApplication app = new JobApplication();
        app.setId(77L);
        app.setJob(job);
        app.setResume(resume);

        when(employerProfileService.findProfileByUserId(2L)).thenReturn(owner);
        when(employerProfileService.findProfileByUserId(3L)).thenReturn(stranger);
        when(jobApplicationRepository.findById(77L)).thenReturn(Optional.of(app));

        ResumeService.DownloadedResume downloaded = resumeService.downloadApplicantResume(2L, 77L);
        assertThat(downloaded.fileName()).isEqualTo("candidate.pdf");
        assertThat(downloaded.resource().exists()).isTrue();

        assertThatThrownBy(() -> resumeService.downloadApplicantResume(3L, 77L))
                .isInstanceOf(ForbiddenException.class);
    }

    @Test
    void deleteResume_deletesMetadataAndFile() throws Exception {
        Path stored = tempDir.resolve("delete-me.pdf");
        Files.writeString(stored, "pdf");

        Resume resume = new Resume();
        resume.setId(5L);
        resume.setJobSeeker(seeker);
        resume.setFilePath(stored.toString());

        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(resumeRepository.findByIdAndJobSeekerId(5L, 10L)).thenReturn(Optional.of(resume));

        resumeService.deleteResume(1L, 5L);

        verify(resumeRepository).delete(resume);
        assertThat(Files.exists(stored)).isFalse();
    }
}
