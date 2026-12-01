import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './components/MainLayout';
import AuthScreen from './components/AuthScreen';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import Workspace from './pages/Workspace';
import SequenceEditor from './pages/SequenceEditor';
import ProjectHistory from './pages/ProjectHistory';
import ContactUs from './pages/ContactUs';
import './App.css';

function AuthenticatedApp() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="analysis" element={<Analysis />} />
          <Route path="workspace" element={<Workspace />} />
          <Route path="editor" element={<SequenceEditor />} />
          <Route path="history" element={<ProjectHistory />} />
          <Route path="contact" element={<ContactUs />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}

export default App;
