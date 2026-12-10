import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

import { HomePage } from "./pages/HomePage";
import { AboutPage } from "./pages/AboutPage";
import { JobsPage } from "./pages/JobsPage";
import { JobDetailsPage } from "./pages/JobDetailsPage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { LoginPage } from "./pages/LoginPage";
import { PortalLoginPage } from "./pages/PortalLoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";

import { SeekerDashboardPage } from "./pages/SeekerDashboardPage";
import { SeekerProfilePage } from "./pages/SeekerProfilePage";
import { SeekerResumeAtsPage } from "./pages/SeekerResumeAtsPage";
import { SeekerApplicationsPage } from "./pages/SeekerApplicationsPage";
import { SeekerRoadmapPage } from "./pages/SeekerRoadmapPage";
import { SeekerInterviewPracticePage } from "./pages/SeekerInterviewPracticePage";

import { EmployerDashboardPage } from "./pages/EmployerDashboardPage";
import { EmployerApplicantsPage } from "./pages/EmployerApplicantsPage";
import { EmployerJobsPage } from "./pages/EmployerJobsPage";
import { EmployerInterviewsPage } from "./pages/EmployerInterviewsPage";
import { EmployerAnalyticsPage } from "./pages/EmployerAnalyticsPage";
import { EmployerCompanyPage } from "./pages/EmployerCompanyPage";
import { VendorActivatePage } from "./pages/VendorActivatePage";

import { AdminDashboardPage } from "./pages/AdminDashboardPage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/portfolio/:slug" element={<PortfolioPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/seeker-portal" element={<PortalLoginPage portal="SEEKER" />} />
          <Route path="/employer-portal" element={<PortalLoginPage portal="EMPLOYER" />} />
          <Route path="/tb-admin-access" element={<PortalLoginPage portal="ADMIN" />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/seeker/resume" element={<SeekerResumeAtsPage />} />

          {/* Customer Segment (Job Seekers & Vendors acting as Customers) */}
          <Route
            path="/seeker"
            element={
              <ProtectedRoute segment="CUSTOMER">
                <SeekerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/profile"
            element={
              <ProtectedRoute segment="CUSTOMER">
                <SeekerProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/applications"
            element={
              <ProtectedRoute segment="CUSTOMER">
                <SeekerApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/roadmap"
            element={
              <ProtectedRoute segment="CUSTOMER">
                <SeekerRoadmapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seeker/interview-practice"
            element={
              <ProtectedRoute segment="CUSTOMER">
                <SeekerInterviewPracticePage />
              </ProtectedRoute>
            }
          />

          {/* Vendor Onboarding */}
          <Route
            path="/vendor/activate"
            element={
              <ProtectedRoute segment="CUSTOMER">
                <VendorActivatePage />
              </ProtectedRoute>
            }
          />

          {/* Vendor Segment (Employers / Companies) */}
          <Route
            path="/employer"
            element={
              <ProtectedRoute segment="VENDOR">
                <EmployerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/applicants"
            element={
              <ProtectedRoute segment="VENDOR">
                <EmployerApplicantsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/jobs"
            element={
              <ProtectedRoute segment="VENDOR">
                <EmployerJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/interviews"
            element={
              <ProtectedRoute segment="VENDOR">
                <EmployerInterviewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/analytics"
            element={
              <ProtectedRoute segment="VENDOR">
                <EmployerAnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/employer/company"
            element={
              <ProtectedRoute segment="VENDOR">
                <EmployerCompanyPage />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute segment="ADMIN">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
