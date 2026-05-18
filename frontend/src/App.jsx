import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { Moon, Sun } from "lucide-react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardLayout from "./pages/DashboardLayout";
import Overview from "./pages/Overview";
import Policies from "./pages/Policies";
import Logs from "./pages/Logs";
import Profile from "./pages/Profile";
import Records from "./pages/Records";
import Patients from "./pages/Patients";
import PatientRecordsView from "./pages/PatientRecordsView";
import AdminDashboard from "./pages/AdminDashboard";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/login" />;
  return children;
};

function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <>
      <Toaster
        theme={theme}
        position="top-right"
        richColors
        toastOptions={
          theme === "dark"
            ? { style: { background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' } }
            : { style: { background: '#ffffff', border: '1px solid #e2e8f0', color: '#0f172a' } }
        }
      />
      <button
        className="theme-toggle-btn"
        onClick={toggleTheme}
        aria-label="Toggle Theme"
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Overview />} />
            <Route path="records" element={<Records />} />
            <Route path="policies" element={<Policies />} />
            <Route path="patients" element={<Patients />} />
            <Route path="view-records" element={<PatientRecordsView />} />
            <Route path="logs" element={<Logs />} />
            <Route path="profile" element={<Profile />} />
            <Route path="admin" element={<AdminDashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
