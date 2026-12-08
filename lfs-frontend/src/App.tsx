import { Navigate, Route, Routes } from "react-router-dom";
import LoginPage from "./pages/auth/LoginPage";
import RegisterFarmerPage from "./pages/auth/RegisterFarmerPage";
import ProtectedRoute from "./componets/common/ProtectedRoute";
import Layout from "./componets/layout/Layout";
import MyProfilePage from "./pages/farmer/MyProfilePage";
import MyApplicationsPage from "./pages/farmer/MyApplicationsPage";
import SubmitApplicationPage from "./pages/farmer/SubmitApplicationPage";
import MyVisitsPage from "./pages/officer/MyVisitsPage";
import LogVisitPage from "./pages/officer/LogVisitPage";
import VerifyFarmersPage from "./pages/officer/VerifyFarmersPage";
import ReviewQueuePage from "./pages/coordinator/ReviewQueuePage";
import DashboardPage from "./pages/admin/DashboardPage";
import CreateStaffPage from "./pages/admin/CreateStaffPage";
import FarmMapPage from "./pages/admin/FarmMapPage";

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterFarmerPage />} />

      {/* Farmer */}
      <Route element={<ProtectedRoute allowedRoles={["Farmer"]}><Layout /></ProtectedRoute>}>
        <Route path="/farmer/profile" element={<MyProfilePage />} />
        <Route path="/farmer/applications" element={<MyApplicationsPage />} />
        <Route path="/farmer/apply" element={<SubmitApplicationPage />} />
      </Route>

      {/* Extension officer */}
      <Route element={<ProtectedRoute allowedRoles={["ExtensionOfficer"]}><Layout /></ProtectedRoute>}>
        <Route path="/officer/visits" element={<MyVisitsPage />} />
        <Route path="/officer/visits/new" element={<LogVisitPage />} />
        <Route path="/officer/farmers" element={<VerifyFarmersPage />} />
      </Route>

      {/* District coordinator */}
      <Route element={<ProtectedRoute allowedRoles={["DistrictCoordinator"]}><Layout /></ProtectedRoute>}>
        <Route path="/coordinator/review" element={<ReviewQueuePage />} />
      </Route>

      {/* Provincial admin */}
      <Route element={<ProtectedRoute allowedRoles={["ProvincialAdmin"]}><Layout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<DashboardPage />} />
        <Route path="/admin/staff/new" element={<CreateStaffPage />} />
      </Route>

      {/* Shared: the map is read-only farmer data, which the backend already
          lets both coordinators and admins fetch. A neutral path avoids
          implying it belongs to one role. */}
      <Route element={<ProtectedRoute allowedRoles={["DistrictCoordinator", "ProvincialAdmin"]}><Layout /></ProtectedRoute>}>
        <Route path="/farm-map" element={<FarmMapPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}