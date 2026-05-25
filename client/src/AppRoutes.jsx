import React, { useContext } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardPage from './pages/DashboardPage';
import ClientsPage from './pages/ClientsPage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboardPage from './pages/AdminDashboardPage';
import TaskHistoryPage from './pages/TaskHistoryPage';
import Navbar from './components/Navbar';
import WelcomePage from './pages/WelcomePage';
import { AuthContext } from './context/AuthContext';
import ClientHistoryPage from './pages/ClientHistoryPage';

export default function AppRoutes() {
  const { user } = useContext(AuthContext) || {};
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <WelcomePage />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="/task-history" element={<ProtectedRoute><TaskHistoryPage /></ProtectedRoute>} />
        <Route path="/client-history" element={<ProtectedRoute><ClientHistoryPage /></ProtectedRoute>} />
      </Routes>
    </Router>
  );
} 