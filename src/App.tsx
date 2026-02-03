import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/Dashboard';
import DoctorDashboard from './pages/doctor/Dashboard';
import ClinicManagement from './pages/admin/ClinicManagement';
import DoctorManagement from './pages/admin/DoctorManagement';
import ShiftMonitoring from './pages/admin/ShiftMonitoring';
import VisitTracking from './pages/admin/VisitTracking';
import ReferralTracking from './pages/admin/ReferralTracking';
import PayrollReporting from './pages/admin/PayrollReporting';
import ClinicStatus from './pages/admin/ClinicStatus';
import LocationAttendance from './pages/doctor/LocationAttendance';
import PersonalSchedule from './pages/doctor/PersonalSchedule';
import VisitLogging from './pages/doctor/VisitLogging';
import ReferralCreation from './pages/doctor/ReferralCreation';

const App: React.FC = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Protected admin routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/clinics" element={<ClinicManagement />} />
            <Route path="/admin/doctors" element={<DoctorManagement />} />
            <Route path="/admin/shifts" element={<ShiftMonitoring />} />
            <Route path="/admin/visits" element={<VisitTracking />} />
            <Route path="/admin/referrals" element={<ReferralTracking />} />
            <Route path="/admin/payroll" element={<PayrollReporting />} />
            <Route path="/admin/status" element={<ClinicStatus />} />
          </Route>

          {/* Protected doctor routes */}
          <Route element={<MainLayout />}>
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/attendance" element={<LocationAttendance />} />
            <Route path="/doctor/schedule" element={<PersonalSchedule />} />
            <Route path="/doctor/visits" element={<VisitLogging />} />
            <Route path="/doctor/referrals" element={<ReferralCreation />} />
          </Route>

          {/* Redirect unknown routes */}
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;
