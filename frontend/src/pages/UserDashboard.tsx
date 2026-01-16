import { useState, useEffect } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { getUserProfile, type UserInfo } from '../api'

interface UserDashboardProps {
  username: string
  onLogout: () => void
}

export default function UserDashboard({ username, onLogout }: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'apis'>('overview')
  const [userProfile, setUserProfile] = useState<UserInfo | null>(null)

  // Fetch user profile on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getUserProfile()
        if (response?.data) {
          setUserProfile(response.data as UserInfo)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      }
    }

    fetchProfile()
  }, [])

  // Real-world API documentation
  const apiEndpoints = [
    {
      method: 'POST',
      endpoint: '/auth/login',
      description: 'Authenticate with username and password',
      example: '{"username": "alice", "password": "secure_pass"}',
      response: '{"access_token": "eyJ...", "user_id": "user_001", "role": "admin"}',
      rateLimit: '100 req/min',
      auth: 'None'
    },
    {
      method: 'POST',
      endpoint: '/auth/register',
      description: 'Create a new user account',
      example: '{"username": "newuser", "email": "user@example.com", "password": "secure"}',
      response: '{"user_id": "user_007", "username": "newuser", "created_at": "2024-01-15T10:30:00Z"}',
      rateLimit: '10 req/min',
      auth: 'None'
    },
    {
      method: 'POST',
      endpoint: '/auth/refresh',
      description: 'Refresh access token using refresh token',
      example: '{"refresh_token": "eyJhbGciOi..."}',
      response: '{"access_token": "eyJ...", "expires_in": 3600}',
      rateLimit: '50 req/min',
      auth: 'Bearer Token'
    },
    {
      method: 'GET',
      endpoint: '/user/profile',
      description: 'Get authenticated user profile information',
      example: 'GET /user/profile',
      response: '{"user_id": "user_001", "username": "alice", "email": "alice@example.com", "role": "admin", "created_at": "2023-06-01T00:00:00Z"}',
      rateLimit: '1000 req/min',
      auth: 'Bearer Token (Required)'
    },
    {
      method: 'GET',
      endpoint: '/user/activities',
      description: 'Get user activity history (last 30 days)',
      example: 'GET /user/activities?days=30&limit=50',
      response: '[{"timestamp": "2024-01-15T10:30:00Z", "action": "login", "ip": "192.168.1.100", "status": "success"}]',
      rateLimit: '500 req/min',
      auth: 'Bearer Token (Required)'
    },
    {
      method: 'GET',
      endpoint: '/admin/logs',
      description: 'Retrieve audit logs (Admin only)',
      example: 'GET /admin/logs?limit=100&offset=0&sort=timestamp',
      response: '[{"id": "log_001", "user": "alice", "action": "allow", "endpoint": "/user/profile", "risk_score": 15}]',
      rateLimit: '100 req/min',
      auth: 'Bearer Token + Admin Role'
    },
    {
      method: 'GET',
      endpoint: '/admin/users',
      description: 'List all users in the system (Admin only)',
      example: 'GET /admin/users?role=admin&status=active',
      response: '[{"user_id": "user_001", "email": "alice@example.com", "role": "admin", "status": "active", "last_login": "2024-01-15"}]',
      rateLimit: '50 req/min',
      auth: 'Bearer Token + Admin Role'
    },
    {
      method: 'GET',
      endpoint: '/public/status',
      description: 'Get API health status (no authentication required)',
      example: 'GET /public/status',
      response: '{"status": "healthy", "uptime": "99.99%", "version": "1.0.0"}',
      rateLimit: '10000 req/min',
      auth: 'None'
    }
  ]

  // User activity stats - use real data if available
  const userStats = [
    { label: 'Email', value: userProfile?.email || 'Loading...', trend: 'Account email' },
    { label: 'User ID', value: userProfile?.id ? userProfile.id.toString() : 'Loading...', trend: 'Unique identifier' },
    { label: 'Role', value: userProfile?.role || 'user', trend: 'Account type' },
    { label: 'Status', value: 'Active', trend: 'Currently online' },
  ]

  return (
    <div className="user-dashboard">
      <Header username={username} userRole="user" onLogout={onLogout} isHomePage={false} onDashboardClick={() => {}} />

      <div className="user-dashboard-container">
        {/* Hero Section */}
        <section className="user-hero">
          <div className="user-hero-content">
            <h1>Welcome, {username}! 👋</h1>
            <p>Your secure access to AccessGuard Zero-Trust Platform</p>
          </div>
        </section>

        {/* Main Content */}
        <div className="user-main">
          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button 
              className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </button>
            <button 
              className={`tab-button ${activeTab === 'apis' ? 'active' : ''}`}
              onClick={() => setActiveTab('apis')}
            >
              🔌 API Reference
            </button>
          </div>

          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="user-tab-content">
              <h2 style={{ color: 'var(--accent)', marginBottom: '32px' }}>Your Activity & Stats</h2>
              
              <div className="stats-grid">
                {userStats.map((stat, idx) => (
                  <div key={idx} className="stat-card">
                    <h3>{stat.value}</h3>
                    <p>{stat.label}</p>
                    <p style={{ fontSize: '12px', color: '#7afcff', marginTop: '8px' }}>{stat.trend}</p>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '48px' }}>
                <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>Quick Actions</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <div style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))',
                    border: '1px solid rgba(122, 252, 255, 0.2)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.5)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(122, 252, 255, 0.2), rgba(155, 92, 255, 0.2))';
                      e.currentTarget.style.transform = 'translateY(-4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.2)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>🔐</div>
                    <h4 style={{ margin: '0 0 8px 0', color: 'var(--accent)' }}>Change Password</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Update your security credentials</p>
                  </div>
                  <div style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))',
                    border: '1px solid rgba(122, 252, 255, 0.2)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.5)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(122, 252, 255, 0.2), rgba(155, 92, 255, 0.2))';
                      e.currentTarget.style.transform = 'translateY(-4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.2)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>📱</div>
                    <h4 style={{ margin: '0 0 8px 0', color: 'var(--accent)' }}>Active Sessions</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Manage your logged-in devices</p>
                  </div>
                  <div style={{
                    padding: '20px',
                    background: 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))',
                    border: '1px solid rgba(122, 252, 255, 0.2)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.5)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(122, 252, 255, 0.2), rgba(155, 92, 255, 0.2))';
                      e.currentTarget.style.transform = 'translateY(-4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.2)';
                      e.currentTarget.style.background = 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>📋</div>
                    <h4 style={{ margin: '0 0 8px 0', color: 'var(--accent)' }}>Download Report</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Export your activity logs (PDF/CSV)</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* APIs Tab */}
          {activeTab === 'apis' && (
            <div className="user-tab-content">
              <h2 style={{ color: 'var(--accent)', marginBottom: '32px' }}>API Reference Documentation</h2>
              
              <div style={{ marginBottom: '48px' }}>
                <div style={{
                  background: 'rgba(122, 252, 255, 0.05)',
                  border: '1px solid rgba(122, 252, 255, 0.2)',
                  borderRadius: '8px',
                  padding: '20px',
                  marginBottom: '24px'
                }}>
                  <h3 style={{ color: 'var(--accent)', marginTop: 0 }}>🔌 Getting Started</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    All API endpoints use Bearer token authentication. Include your access token in the <code style={{ background: 'rgba(122, 252, 255, 0.1)', padding: '4px 8px', borderRadius: '3px' }}>Authorization</code> header:
                  </p>
                  <code style={{ display: 'block', background: 'rgba(122, 252, 255, 0.1)', padding: '12px', borderRadius: '4px', marginTop: '12px' }}>
                    Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                  </code>
                </div>

                <h3 style={{ color: 'var(--accent)', marginBottom: '16px' }}>Available Endpoints</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {apiEndpoints.map((api, idx) => (
                    <div key={idx} style={{
                      background: 'rgba(122, 252, 255, 0.03)',
                      border: '1px solid rgba(122, 252, 255, 0.1)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      transition: 'all 0.3s ease'
                    }}>
                      <div style={{ padding: '16px', borderBottom: '1px solid rgba(122, 252, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <span style={{
                            background: api.method === 'POST' ? 'rgba(255, 170, 0, 0.2)' : 'rgba(122, 252, 255, 0.2)',
                            color: api.method === 'POST' ? '#ffaa00' : '#7afcff',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '600',
                            textTransform: 'uppercase',
                            minWidth: '45px',
                            textAlign: 'center'
                          }}>
                            {api.method}
                          </span>
                          <code style={{ fontWeight: '500', color: 'var(--accent)' }}>{api.endpoint}</code>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          Auth: {api.auth === 'None' ? '❌' : '✓'} Rate: {api.rateLimit}
                        </span>
                      </div>
                      <div style={{ padding: '16px' }}>
                        <p style={{ margin: '0 0 12px 0', color: 'var(--text-primary)', fontWeight: '500' }}>{api.description}</p>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <div>
                            <div style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: '600', marginBottom: '6px' }}>Request:</div>
                            <code style={{ display: 'block', background: 'rgba(122, 252, 255, 0.1)', padding: '8px', borderRadius: '4px', fontSize: '11px', wordBreak: 'break-all', color: 'var(--text-primary)' }}>
                              {api.example}
                            </code>
                          </div>
                          <div>
                            <div style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: '600', marginBottom: '6px' }}>Response:</div>
                            <code style={{ display: 'block', background: 'rgba(122, 252, 255, 0.1)', padding: '8px', borderRadius: '4px', fontSize: '11px', wordBreak: 'break-all', color: 'var(--text-primary)', maxHeight: '100px', overflow: 'auto' }}>
                              {api.response}
                            </code>
                          </div>
                        </div>
                        
                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(122, 252, 255, 0.1)', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
                          <span>Auth Required: <span style={{ color: api.auth === 'None' ? '#ff0000' : '#00ff00' }}>{api.auth}</span></span>
                          <span>Rate Limit: <span style={{ color: 'var(--accent)' }}>{api.rateLimit}</span></span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{
                background: 'linear-gradient(135deg, rgba(122, 252, 255, 0.1), rgba(155, 92, 255, 0.1))',
                border: '1px solid rgba(122, 252, 255, 0.2)',
                borderRadius: '8px',
                padding: '24px',
                textAlign: 'center'
              }}>
                <h3 style={{ color: 'var(--accent)', marginTop: 0 }}>📖 Full Documentation</h3>
                <p style={{ margin: '12px 0', color: 'var(--text-secondary)' }}>
                  For detailed API documentation, interactive examples, and SDKs, visit our API docs:
                </p>
                <button 
                  onClick={() => window.open('http://localhost:8080/docs', '_blank')}
                  style={{
                    background: 'linear-gradient(90deg, #7afcff, #9b5cff)',
                    color: '#05060a',
                    border: 'none',
                    padding: '10px 24px',
                    borderRadius: '6px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(122, 252, 255, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  OpenAPI (Swagger) →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
