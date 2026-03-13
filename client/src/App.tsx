import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import ProtectedRoute from '@/routes/ProtectedRoute';

// Lazy-loaded pages
const LoginPage = React.lazy(() => import('@/pages/LoginPage'));
const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'));
const ClientsPage = React.lazy(() => import('@/pages/ClientsPage'));
const ClientDetailPage = React.lazy(() => import('@/pages/ClientDetailPage'));
const LeadsPage = React.lazy(() => import('@/pages/LeadsPage'));
const LeadDetailPage = React.lazy(() => import('@/pages/LeadDetailPage'));
const QuotesPage = React.lazy(() => import('@/pages/QuotesPage'));
const QuoteDetailPage = React.lazy(() => import('@/pages/QuoteDetailPage'));
const JobsPage = React.lazy(() => import('@/pages/JobsPage'));
const JobDetailPage = React.lazy(() => import('@/pages/JobDetailPage'));
const SchedulePage = React.lazy(() => import('@/pages/SchedulePage'));
const TechniciansPage = React.lazy(() => import('@/pages/TechniciansPage'));
const TechnicianDetailPage = React.lazy(() => import('@/pages/TechnicianDetailPage'));
const RemindersPage = React.lazy(() => import('@/pages/RemindersPage'));
const ReportsPage = React.lazy(() => import('@/pages/ReportsPage'));
const SettingsPage = React.lazy(() => import('@/pages/SettingsPage'));

// Layout wrapper for authenticated routes
const AppLayout = React.lazy(() => import('@/components/AppLayout'));

function LoadingFallback() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-navy border-t-transparent" />
    </div>
  );
}

export default function App() {
  return (
    <>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/clients/:id" element={<ClientDetailPage />} />
              <Route path="/leads" element={<LeadsPage />} />
              <Route path="/leads/:id" element={<LeadDetailPage />} />
              <Route path="/quotes" element={<QuotesPage />} />
              <Route path="/quotes/:id" element={<QuoteDetailPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/jobs/:id" element={<JobDetailPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/technicians" element={<TechniciansPage />} />
              <Route path="/technicians/:id" element={<TechnicianDetailPage />} />
              <Route path="/reminders" element={<RemindersPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>

      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          duration: 4000,
        }}
      />
    </>
  );
}
