import React, { useState } from 'react'
import Header from '../components/Header'
import { postJSON, saveTokens, type TokenData, getErrorMessage } from '../api'

interface RegisterProps {
  onSuccess: () => void
  onBackToHome?: () => void
}

export default function Register({ onSuccess, onBackToHome }: RegisterProps) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<'user' | 'admin'>('user')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    
    // Validation
    if (!username.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('All fields are required')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (!email.includes('@')) {
      setError('Please enter a valid email address')
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      const resp = await postJSON<TokenData>('/register', {
        username: username.trim(),
        email: email.trim(),
        password,
        role: role,
      })

      if (resp?.status >= 200 && resp.status < 300 && resp.data?.access_token) {
        saveTokens(resp.data)
        onSuccess()
        return
      }

      // Surface error message from backend
      const msg = getErrorMessage(resp?.data) || 'Registration failed'
      setError(msg)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="register-page">
      <Header isHomePage={false} onLoginClick={onBackToHome} />
      
      <div className="register-container">
        <div className="register-panel">
          <div className="register-header">
            <h1>Create Account</h1>
            <p>Join AccessGuard and protect your APIs</p>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="register-form">
            {/* Username Field */}
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                disabled={isLoading}
              />
            </div>

            {/* Email Field */}
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading}
              />
            </div>

            {/* Confirm Password Field */}
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                disabled={isLoading}
              />
            </div>

            {/* Account Type Selection */}
            <div className="form-group">
              <label htmlFor="role">Account Type</label>
              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
                disabled={isLoading}
              >
                <option value="user">Regular User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
              style={{ marginTop: '8px' }}
            >
              {isLoading ? '⟳ Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="register-footer">
            <p>
              Already have an account?{' '}
              <button
                onClick={onBackToHome}
                className="link-btn"
              >
                Sign In
              </button>
            </p>
          </div>

          <div className="register-info">
            ✓ Secure • ✓ Instant Setup • ✓ No Credit Card Required
          </div>
        </div>
      </div>
    </div>
  )
}

