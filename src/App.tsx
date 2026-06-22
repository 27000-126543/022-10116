import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "@/components/Layout/MainLayout";
import Dashboard from "@/pages/Dashboard";
import Courses from "@/pages/Courses";
import StorePlans from "@/pages/StorePlans";
import Staff from "@/pages/Staff";
import Exams from "@/pages/Exams";
import Certificates from "@/pages/Certificates";
import Inspections from "@/pages/Inspections";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="courses" element={<Courses />} />
          <Route path="store-plans" element={<StorePlans />} />
          <Route path="staff" element={<Staff />} />
          <Route path="exams" element={<Exams />} />
          <Route path="certificates" element={<Certificates />} />
          <Route path="inspections" element={<Inspections />} />
        </Route>
      </Routes>
    </Router>
  );
}
