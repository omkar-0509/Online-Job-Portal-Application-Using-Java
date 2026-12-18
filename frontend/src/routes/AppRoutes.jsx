import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminLayout from '../layouts/AdminLayout';
import EmployerLayout from '../layouts/EmployerLayout';
import JobSeekerLayout from '../layouts/JobSeekerLayout';
import PublicLayout from '../layouts/PublicLayout';
import HomePage from '../pages/public/HomePage';
import { USER_ROLES } from '../utils/constants';

const FindJobsPage = lazy(() => import('../pages/public/FindJobsPage'));
const JobDetailsPage = lazy(() => import('../pages/public/JobDetailsPage'));
const AboutUsPage = lazy(() => import('../pages/public/AboutUsPage'));
const ContactUsPage = lazy(() => import('../pages/public/ContactUsPage'));
const NotFoundPage = lazy(() => import('../pages/public/NotFoundPage'));

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));
const ChangePasswordPage = lazy(() => import('../pages/auth/ChangePasswordPage'));

const JobSeekerDashboardPage = lazy(() => import('../pages/job-seeker/JobSeekerDashboardPage'));
const JobSeekerProfilePage = lazy(() => import('../pages/job-seeker/JobSeekerProfilePage'));
const EditJobSeekerProfilePage = lazy(() => import('../pages/job-seeker/EditJobSeekerProfilePage'));
const MyResumesPage = lazy(() => import('../pages/job-seeker/MyResumesPage'));
const UploadResumePage = lazy(() => import('../pages/job-seeker/UploadResumePage'));
const SavedJobsPage = lazy(() => import('../pages/job-seeker/SavedJobsPage'));
const MyApplicationsPage = lazy(() => import('../pages/job-seeker/MyApplicationsPage'));
const ApplicationDetailsPage = lazy(() => import('../pages/job-seeker/ApplicationDetailsPage'));

const EmployerDashboardPage = lazy(() => import('../pages/employer/EmployerDashboardPage'));
const CompanyProfilePage = lazy(() => import('../pages/employer/CompanyProfilePage'));
const EditCompanyProfilePage = lazy(() => import('../pages/employer/EditCompanyProfilePage'));
const JobFormPage = lazy(() => import('../pages/employer/JobFormPage'));
const ManageJobsPage = lazy(() => import('../pages/employer/ManageJobsPage'));
const EmployerJobDetailsPage = lazy(() => import('../pages/employer/EmployerJobDetailsPage'));
const ViewApplicantsPage = lazy(() => import('../pages/employer/ViewApplicantsPage'));
const ApplicantDetailsPage = lazy(() => import('../pages/employer/ApplicantDetailsPage'));

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const ManageUsersPage = lazy(() => import('../pages/admin/ManageUsersPage'));
const ManageEmployersPage = lazy(() => import('../pages/admin/ManageEmployersPage'));
const ManageAdminJobsPage = lazy(() => import('../pages/admin/ManageAdminJobsPage'));
const ManageApplicationsAdminPage = lazy(() => import('../pages/admin/ManageApplicationsAdminPage'));
const ContactMessagesAdminPage = lazy(() => import('../pages/admin/ContactMessagesAdminPage'));
const ReportsPage = lazy(() => import('../pages/admin/ReportsPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner text="Loading page..." fullHeight />}>
      <Routes>
        {/* Public & Authentication Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutUsPage />} />
          <Route path="/contact" element={<ContactUsPage />} />
          <Route path="/jobs" element={<FindJobsPage detailPathPrefix="/jobs" />} />
          <Route path="/jobs/:jobId" element={<JobDetailsPage backPath="/jobs" detailPathPrefix="/jobs" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Job Seeker Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.JOB_SEEKER]} />}>
          <Route path="/job-seeker" element={<JobSeekerLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<JobSeekerDashboardPage />} />
            <Route path="profile" element={<JobSeekerProfilePage />} />
            <Route path="profile/edit" element={<EditJobSeekerProfilePage />} />
            <Route path="resumes" element={<MyResumesPage />} />
            <Route path="resumes/upload" element={<UploadResumePage />} />
            <Route path="jobs" element={<FindJobsPage detailPathPrefix="/job-seeker/jobs" />} />
            <Route
              path="jobs/:jobId"
              element={<JobDetailsPage backPath="/job-seeker/jobs" detailPathPrefix="/job-seeker/jobs" />}
            />
            <Route path="saved-jobs" element={<SavedJobsPage />} />
            <Route path="applications" element={<MyApplicationsPage />} />
            <Route path="applications/:applicationId" element={<ApplicationDetailsPage />} />
            <Route path="change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        {/* Employer Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.EMPLOYER]} />}>
          <Route path="/employer" element={<EmployerLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<EmployerDashboardPage />} />
            <Route path="profile" element={<CompanyProfilePage />} />
            <Route path="profile/edit" element={<EditCompanyProfilePage />} />
            <Route path="post-job" element={<JobFormPage mode="create" />} />
            <Route path="manage-jobs" element={<ManageJobsPage />} />
            <Route path="jobs/:jobId" element={<EmployerJobDetailsPage />} />
            <Route path="jobs/:jobId/edit" element={<JobFormPage mode="edit" />} />
            <Route path="jobs/:jobId/applicants" element={<ViewApplicantsPage />} />
            <Route path="applicants" element={<ViewApplicantsPage />} />
            <Route path="applicants/:applicationId" element={<ApplicantDetailsPage />} />
            <Route path="change-password" element={<ChangePasswordPage />} />
          </Route>
        </Route>

        {/* Admin Protected Routes */}
        <Route element={<ProtectedRoute allowedRoles={[USER_ROLES.ADMIN]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<ManageUsersPage />} />
            <Route
              path="job-seekers"
              element={
                <ManageUsersPage
                  fixedRole={USER_ROLES.JOB_SEEKER}
                  title="Manage Job Seekers"
                  subtitle="View candidate accounts and manage account status."
                />
              }
            />
            <Route path="employers" element={<ManageEmployersPage />} />
            <Route path="jobs" element={<ManageAdminJobsPage />} />
            <Route path="applications" element={<ManageApplicationsAdminPage />} />
            <Route path="contact-messages" element={<ContactMessagesAdminPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>
        </Route>

        {/* Fallback 404 */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
