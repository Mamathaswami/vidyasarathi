import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { OfflineProvider } from './context/OfflineContext'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Lessons from './pages/Lessons'
import LessonView from './pages/LessonView'
import LessonEdit from './pages/LessonEdit'
import Quiz from './pages/Quiz'
import Chatbot from './pages/Chatbot'

// Components
import Layout from './components/Layout/Layout'
import OfflineIndicator from './components/Common/OfflineIndicator'

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }
  
  if (!user) {
    return <Navigate to="/login" replace />
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }
  
  return children
}

// Dashboard Router based on role
function DashboardRouter() {
  const { user } = useAuth()
  
  switch (user?.role) {
    case 'admin':
      return <AdminDashboard />
    case 'teacher':
      return <TeacherDashboard />
    default:
      return <StudentDashboard />
  }
}

function App() {
  return (
    <AuthProvider>
      <OfflineProvider>
        <Router>
          <OfflineIndicator />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Protected routes */}
            <Route path="/" element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }>
              <Route index element={<DashboardRouter />} />
              <Route path="lessons" element={<Lessons />} />
              <Route path="lessons/:id" element={<LessonView />} />
              <Route path="lessons/create" element={<LessonEdit />} />
              <Route path="lessons/edit/:id" element={<LessonEdit />} />
              <Route path="quiz/:id" element={<Quiz />} />
              <Route path="chatbot" element={<Chatbot />} />
            </Route>
          </Routes>
        </Router>
      </OfflineProvider>
    </AuthProvider>
  )
}

export default App

