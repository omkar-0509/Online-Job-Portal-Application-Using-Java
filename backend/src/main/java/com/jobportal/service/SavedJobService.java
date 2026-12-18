package com.jobportal.service;

import com.jobportal.dto.response.PagedResponse;
import com.jobportal.dto.response.SavedJobResponse;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.SavedJob;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.SavedJobRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final JobSeekerProfileService jobSeekerProfileService;

    public SavedJobService(
            SavedJobRepository savedJobRepository,
            JobRepository jobRepository,
            JobSeekerProfileService jobSeekerProfileService
    ) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.jobSeekerProfileService = jobSeekerProfileService;
    }

    @Transactional
    public SavedJobResponse saveJob(Long jobSeekerUserId, Long jobId) {
        JobSeekerProfile jobSeeker = jobSeekerProfileService.findProfileByUserId(jobSeekerUserId);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (savedJobRepository.existsByJobIdAndJobSeekerId(job.getId(), jobSeeker.getId())) {
            throw new DuplicateResourceException("Job is already saved");
        }

        SavedJob savedJob = new SavedJob();
        savedJob.setJob(job);
        savedJob.setJobSeeker(jobSeeker);

        return SavedJobResponse.from(savedJobRepository.save(savedJob));
    }

    @Transactional
    public void unsaveJob(Long jobSeekerUserId, Long jobId) {
        JobSeekerProfile jobSeeker = jobSeekerProfileService.findProfileByUserId(jobSeekerUserId);
        SavedJob savedJob = savedJobRepository.findByJobIdAndJobSeekerId(jobId, jobSeeker.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Saved job not found"));
        savedJobRepository.delete(savedJob);
    }

    @Transactional(readOnly = true)
    public PagedResponse<SavedJobResponse> getMySavedJobs(Long jobSeekerUserId, Pageable pageable) {
        JobSeekerProfile jobSeeker = jobSeekerProfileService.findProfileByUserId(jobSeekerUserId);
        Page<SavedJobResponse> page = savedJobRepository.findByJobSeekerId(jobSeeker.getId(), pageable)
                .map(SavedJobResponse::from);
        return PagedResponse.from(page);
    }
}
