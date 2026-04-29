import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import SeekerLayout from '../layouts/SeekerLayout';
import Dashboard from '../pages/seeker/Dashboard';
import JobSearch from '../pages/seeker/JobSearch';
import JobDetails from '../pages/seeker/JobDetails';
import SavedJobs from '../pages/seeker/SavedJobs';
import Applications from '../pages/seeker/Applications';
import ApplicationTracking from '../pages/seeker/ApplicationTracking';

import Profile from '../pages/seeker/Profile';

const SeekerRoutes = () => {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute allowedRoles={['JOB_SEEKER']}>
            <SeekerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="jobs" element={<JobSearch />} />
        <Route path="jobs/:jobId" element={<JobDetails />} />
        <Route path="saved-jobs" element={<SavedJobs />} />
        <Route path="applications" element={<Applications />} />
        <Route path="application-tracking/:applicationId" element={<ApplicationTracking />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default SeekerRoutes;
