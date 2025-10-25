import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from "react-hot-toast";
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import IssueDetail from './pages/IssueDetail';
import IssueForm from './pages/IssueForm';
import Nav from './components/Nav';
import Profile from './pages/Profile';
import AdminUsers from'./pages/AdminUsers';
import ActivityLog from'./pages/ActivityLog';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <div className="min-h-screen bg-background dark:bg-gray-900 transition-colors duration-300">

      <Toaster
  position="top-center"
  reverseOrder={false}
  toastOptions={{
    style: {
      marginTop: "60px", // optional
    },
  }}
/>


      <Nav />

      <div className="container mx-auto p-4">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<PrivateRoute><Dashboard/></PrivateRoute>} />
          <Route path="/issues/new" element={<PrivateRoute><IssueForm /></PrivateRoute>} />
          <Route path="/issues/:id" element={<PrivateRoute><IssueDetail /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile/></PrivateRoute>} />
          <Route path="/admin/users" element={<PrivateRoute><AdminUsers/></PrivateRoute>} />
          <Route path="/activity" element={<PrivateRoute><ActivityLog /></PrivateRoute>} />
        </Routes>
      </div>

    </div>
  );
}
