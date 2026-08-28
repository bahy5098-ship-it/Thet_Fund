import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Interns from './pages/Interns';
import InternDetail from './pages/InternDetail';
import Opportunities from './pages/Opportunities';
import OpportunityDetail from './pages/OpportunityDetail';
import Institutions from './pages/Institutions';
import Placements from './pages/Placements';
import Matching from './pages/Matching';
import Skills from './pages/Skills';
import Reports from './pages/Reports';
import Users from './pages/Users';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/interns" element={<ProtectedRoute roles={['admin', 'officer', 'institution']}><Interns /></ProtectedRoute>} />
      <Route path="/interns/:id" element={<ProtectedRoute><InternDetail /></ProtectedRoute>} />
      <Route path="/opportunities" element={<ProtectedRoute><Opportunities /></ProtectedRoute>} />
      <Route path="/opportunities/:id" element={<ProtectedRoute><OpportunityDetail /></ProtectedRoute>} />
      <Route path="/institutions" element={<ProtectedRoute roles={['admin', 'officer']}><Institutions /></ProtectedRoute>} />
      <Route path="/placements" element={<ProtectedRoute roles={['admin', 'officer']}><Placements /></ProtectedRoute>} />
      <Route path="/matching" element={<ProtectedRoute><Matching /></ProtectedRoute>} />
      <Route path="/skills" element={<ProtectedRoute roles={['admin', 'officer']}><Skills /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute roles={['admin', 'officer']}><Reports /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute roles={['admin']}><Users /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
