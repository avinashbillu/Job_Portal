import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import EmployerLayout from "../layouts/EmployerLayout";
import Dashboard from "../pages/employer/Dashboard";
import CreateCompany from "../pages/employer/CreateCompany";
import ManageJobs from "../pages/employer/ManageJobs";
import Applicants from "../pages/employer/Applicants";
import CompanyProfile from "../pages/employer/CompanyProfile";

const EmployerRoutes = () => {
  return (
    <Routes>
      <Route
        element={
          <ProtectedRoute allowedRoles={["EMPLOYER"]}>
            <EmployerLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="company" element={<CompanyProfile />} />
        <Route path="company/edit" element={<CreateCompany />} />
        <Route path="jobs" element={<ManageJobs />} />
        <Route path="applicants" element={<Applicants />} />
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Routes>
  );
};

export default EmployerRoutes;
