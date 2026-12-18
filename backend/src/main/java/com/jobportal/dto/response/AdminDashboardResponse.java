package com.jobportal.dto.response;

public record AdminDashboardResponse(
        long totalUsers,
        long totalJobSeekers,
        long totalEmployers,
        long verifiedEmployers,
        long pendingVerificationEmployers,
        long totalJobs,
        long openJobs,
        long totalApplications,
        long newContactMessages
) {
}
