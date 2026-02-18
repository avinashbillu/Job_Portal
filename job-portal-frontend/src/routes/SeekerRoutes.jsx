import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import SeekerLayout from '../layouts/SeekerLayout';
import Dashboard from '../pages/seeker/Dashboard';
import JobSearch from '../pages/seeker/JobSearch';
import SavedJobs from '../pages/seeker/SavedJobs';
import Applications from '../pages/seeker/Applications';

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
        <Route path="jobs" element={<JobSearch />} />
        <Route path="saved-jobs" element={<SavedJobs />} />
        <Route path="applications" element={<Applications />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default SeekerRoutes;
