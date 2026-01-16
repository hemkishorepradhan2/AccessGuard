import { useState, useCallback } from 'react'
import HomePage from './pages/HomePage'
import AdminDashboard from './pages/AdminDashboard'
import UserDashboard from './pages/UserDashboard'
import Register from './pages/Register'
import Login from './Login'
import { getAccessToken, clearTokens, getUserFromToken } from './api'

interface User {
  username: string
  role: string
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getAccessToken())
  const [currentPage, setCurrentPage] = useState<'home' | 'register' | 'login' | 'dashboard'>('home')
  const user: User | null = loggedIn ? getUserFromToken() : null

  const handleLogout = useCallback(() => {
    clearTokens()
    setLoggedIn(false)
    setCurrentPage('home')
    window.location.href = '/'
  }, [])

  const handleLoginClick = useCallback(() => {
    setCurrentPage('login')
  }, [])

  const handleRegisterClick = useCallback(() => {
    setCurrentPage('register')
  }, [])

  const handleBackToHome = useCallback(() => {
    setCurrentPage('home')
  }, [])

  const handleDashboardClick = useCallback(() => {
    setCurrentPage('dashboard')
  }, [])

  // Show register page if requested
  if (currentPage === 'register' && !loggedIn) {
    return (
      <Register 
        onSuccess={() => {
          setLoggedIn(true)
          setCurrentPage('dashboard')
        }}
        onBackToHome={handleBackToHome}
      />
    )
  }

  // Show login modal if requested
  if (currentPage === 'login' && !loggedIn) {
    return (
      <>
        <Login onSuccess={() => {
          setLoggedIn(true)
          setCurrentPage('dashboard')
        }} />
      </>
    )
  }

  // Show admin dashboard if user is authenticated and admin
  if (loggedIn && user && user.role === 'admin' && currentPage === 'dashboard') {
    return <AdminDashboard username={user.username} onLogout={handleLogout} />
  }

  // Show user dashboard if user is authenticated and regular user
  if (loggedIn && user && currentPage === 'dashboard') {
    return <UserDashboard username={user.username} onLogout={handleLogout} />
  }

  // Show home page (with or without login) as the default landing page
  return (
    <HomePage 
      isLoggedIn={loggedIn} 
      username={user?.username} 
      userRole={user?.role} 
      onLogout={handleLogout} 
      onLoginClick={handleLoginClick} 
      onRegisterClick={handleRegisterClick}
      onDashboardClick={handleDashboardClick}
    />
  )
}
