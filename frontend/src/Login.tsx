import React, { useState } from 'react'
import { postJSON, postForm, saveTokens, type TokenData, getErrorMessage } from './api'

interface LoginProps {
  onSuccess: () => void
}

export default function Login({ onSuccess }: LoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function doLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('Username and password are required')
      return
    }

    try {
      setIsLoading(true)
      setError(null)
      
      // try OAuth2 token endpoint (form)
      const tokenResp = await postForm<TokenData>('/token', { username, password })
      if (tokenResp?.status >= 200 && tokenResp.status < 300 && tokenResp.data?.access_token) {
        saveTokens(tokenResp.data)
        onSuccess()
        return
      }
      
      // fallback to JSON /login
      const jsonResp = await postJSON<TokenData>('/login', { username, password })
      if (jsonResp?.status >= 200 && jsonResp.status < 300 && jsonResp.data?.access_token) {
        saveTokens(jsonResp.data)
        onSuccess()
        return
      }
      
      // surface error message from backend if available
      const msg = getErrorMessage(tokenResp?.data) || getErrorMessage(jsonResp?.data) || 'Login failed'
      setError(msg)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login error')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="login-container">
      <div className="login-panel">
        <div className="login-header">
          <h1>🔐 AccessGuard</h1>
          <p>Zero-Trust Security Dashboard</p>
        </div>
        
        <form onSubmit={doLogin}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input 
              id="username"
              type="text" 
              placeholder="Enter your username"
              value={username} 
              onChange={(e) => setUsername(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input 
              id="password"
              type="password" 
              placeholder="Enter your password"
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoading}
            />
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <button type="submit" disabled={isLoading} className="btn-primary">
            {isLoading ? '⟳ Signing in...' : 'Sign In'}
          </button>
        </form>
        
        <div className="login-footer">
          <p>Demo credentials available in system</p>
        </div>
      </div>
    </div>
  )
}
