import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import DashboardLayout from "./pages/DashboardLayout";
import MeasurementsDashboard from "./pages/MeasurementsDashboard";
import BillingDashboard from "./pages/BillingDashboard";
import SearchUpdateDashboard from "./pages/SearchUpdateDashboard";
import '../style.css';
const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<MeasurementsDashboard />} />
          <Route path="billing" element={<BillingDashboard />} />
          <Route path="customers" element={<SearchUpdateDashboard />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;

