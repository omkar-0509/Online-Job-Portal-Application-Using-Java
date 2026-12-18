package com.jobportal.service;

import com.jobportal.dto.response.PagedResponse;
import com.jobportal.dto.response.SavedJobResponse;
import com.jobportal.entity.EmployerProfile;
import com.jobportal.entity.Job;
import com.jobportal.entity.JobSeekerProfile;
import com.jobportal.entity.SavedJob;
import com.jobportal.exception.DuplicateResourceException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.SavedJobRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SavedJobServiceTest {

    @Mock
    private SavedJobRepository savedJobRepository;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private JobSeekerProfileService jobSeekerProfileService;

    @InjectMocks
    private SavedJobService savedJobService;

    private JobSeekerProfile seeker;
    private Job job;

    @BeforeEach
    void setUp() {
        seeker = new JobSeekerProfile();
        seeker.setId(10L);

        EmployerProfile employer = new EmployerProfile();
        employer.setCompanyName("Acme Tech");

        job = new Job();
        job.setId(50L);
        job.setEmployer(employer);
        job.setTitle("Java Developer");
        job.setLocation("Remote");
        job.setCategory("Engineering");
    }

    @Test
    void saveUnsaveAndListJobs() {
        when(jobSeekerProfileService.findProfileByUserId(1L)).thenReturn(seeker);
        when(jobRepository.findById(50L)).thenReturn(Optional.of(job));
        when(savedJobRepository.existsByJobIdAndJobSeekerId(50L, 10L)).thenReturn(false).thenReturn(true);
        when(savedJobRepository.save(any(SavedJob.class))).thenAnswer(inv -> {
            SavedJob s = inv.getArgument(0);
            s.setId(88L);
            return s;
        });

        SavedJobResponse saved = savedJobService.saveJob(1L, 50L);
        assertThat(saved.id()).isEqualTo(88L);
        assertThat(saved.jobTitle()).isEqualTo("Java Developer");

        assertThatThrownBy(() -> savedJobService.saveJob(1L, 50L))
                .isInstanceOf(DuplicateResourceException.class);

        SavedJob entity = new SavedJob();
        entity.setId(88L);
        entity.setJob(job);
        entity.setJobSeeker(seeker);

        when(savedJobRepository.findByJobSeekerId(10L, PageRequest.of(0, 10)))
                .thenReturn(new PageImpl<>(List.of(entity)));
        PagedResponse<SavedJobResponse> page = savedJobService.getMySavedJobs(1L, PageRequest.of(0, 10));
        assertThat(page.totalElements()).isEqualTo(1);

        when(savedJobRepository.findByJobIdAndJobSeekerId(50L, 10L)).thenReturn(Optional.of(entity));
        savedJobService.unsaveJob(1L, 50L);
        verify(savedJobRepository).delete(entity);

        when(savedJobRepository.findByJobIdAndJobSeekerId(999L, 10L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> savedJobService.unsaveJob(1L, 999L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
