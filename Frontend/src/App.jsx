import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import PageTransition from './components/PageTransition'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
import CareerExplorer from './pages/CareerExplorer'
import CareerDetail from './pages/CareerDetail'
import Resources from './pages/Resources'
import Quiz from './pages/Quiz'
import SuccessStories from './pages/SuccessStories'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminCareers from './pages/admin/AdminCareers'
import AdminResources from './pages/admin/AdminResources'
import AdminQuiz from './pages/admin/AdminQuiz'
import AdminFeedback from './pages/admin/AdminFeedback'

function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="careers" element={<AdminCareers />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="quiz" element={<AdminQuiz />} />
          <Route path="feedback" element={<AdminFeedback />} />
        </Route>
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/home" element={<Dashboard />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/careers" element={<CareerExplorer />} />
          <Route path="/careers/:id" element={<CareerDetail />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/success-stories" element={<SuccessStories />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </PageTransition>
    </AnimatePresence>
  )
}

export default App
