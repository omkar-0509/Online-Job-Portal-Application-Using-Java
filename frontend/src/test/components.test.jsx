import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import JobCard from '../components/JobCard';
import Pagination from '../components/Pagination';
import ProtectedRoute from '../components/ProtectedRoute';
import StatusBadge from '../components/StatusBadge';
import { AuthContext } from '../context/AuthContext';

describe('reusable components', () => {
  it('renders JobCard with title, company, and salary range', () => {
    render(
      <MemoryRouter>
        <JobCard
          job={{
            id: 1,
            title: 'Senior Java Engineer',
            companyName: 'Acme Tech',
            companyVerified: true,
            location: 'Remote',
            jobType: 'FULL_TIME',
            workMode: 'REMOTE',
            experienceLevel: 'SENIOR',
            minSalary: 120000,
            maxSalary: 150000,
            salaryCurrency: 'USD',
            skillsRequired: 'Java,Spring Boot,MySQL',
            createdAt: '2026-12-01T10:00:00Z',
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Senior Java Engineer')).toBeInTheDocument();
    expect(screen.getByText('Acme Tech')).toBeInTheDocument();
    expect(screen.getByText('$120,000 - $150,000')).toBeInTheDocument();
  });

  it('renders StatusBadge and Pagination', () => {
    render(
      <div>
        <StatusBadge status="SHORTLISTED" />
        <Pagination page={0} totalPages={3} totalElements={25} onPageChange={() => {}} />
      </div>
    );

    expect(screen.getByText('Shortlisted')).toBeInTheDocument();
    expect(screen.getByText(/25 total/)).toBeInTheDocument();
  });

  it('redirects unauthenticated or wrong-role users in ProtectedRoute', () => {
    render(
      <AuthContext.Provider value={{ isAuthenticated: false, role: null, loading: false }}>
        <MemoryRouter initialEntries={['/employer/dashboard']}>
          <Routes>
            <Route element={<ProtectedRoute allowedRoles={['EMPLOYER']} />}>
              <Route path="/employer/dashboard" element={<div>Employer Secret</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();

    render(
      <AuthContext.Provider value={{ isAuthenticated: true, role: 'JOB_SEEKER', loading: false }}>
        <MemoryRouter initialEntries={['/admin/dashboard']}>
          <Routes>
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin/dashboard" element={<div>Admin Secret</div>} />
            </Route>
            <Route path="/job-seeker/dashboard" element={<div>Job Seeker Home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    expect(screen.getByText('Job Seeker Home')).toBeInTheDocument();
  });
});
