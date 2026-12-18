package com.jobportal.validation;

import com.jobportal.dto.request.JobRequest;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class SalaryRangeValidator implements ConstraintValidator<ValidSalaryRange, JobRequest> {

    @Override
    public boolean isValid(JobRequest request, ConstraintValidatorContext context) {
        if (request == null || request.minSalary() == null || request.maxSalary() == null) {
            return true;
        }
        return request.minSalary().compareTo(request.maxSalary()) <= 0;
    }
}
