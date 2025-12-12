import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Landing } from './pages/Landing';
import { Signin } from './pages/Signin';
import { Signup } from './pages/Signup';
import { UserDashboard } from './pages/UserDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { UserRole } from './types';

const PrivateRoute: React.FC<{ children: React.ReactElement, requiredRole?: UserRole }> = ({ children, requiredRole }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    // If trying to access admin page as user, or user page as admin (though admin usually has access to everything, strictly separating here based on prompt flows)
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<Signin />} />
      <Route path="/signup" element={<Signup />} />
      
      <Route 
        path="/dashboard" 
        element={
          <PrivateRoute requiredRole={UserRole.USER}>
            <UserDashboard />
          </PrivateRoute>
        } 
      />
      
      <Route 
        path="/admin/dashboard" 
        element={
          <PrivateRoute requiredRole={UserRole.ADMIN}>
            <AdminDashboard />
          </PrivateRoute>
        } 
      />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white">
          <Navbar />
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;