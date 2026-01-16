import { useEffect, useState, useCallback } from 'react'
import Header from '../components/Header'
import { getLogs, postJSON, get, type AuditLog, getErrorMessage } from '../api'

interface AdminDashboardProps {
  username: string
  onLogout: () => void
}

interface User {
  id?: number
  username: string
  email: string
  role: 'user' | 'admin'
}

export default function AdminDashboard({ username, onLogout }: AdminDashboardProps) {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [activeTab, setActiveTab] = useState<'dashboard' | 'logs' | 'users'>('dashboard')
  const [userFilter, setUserFilter] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateUserModal, setShowCreateUserModal] = useState(false)
  const [createUserError, setCreateUserError] = useState<string | null>(null)
  const [createUserSuccess, setCreateUserSuccess] = useState<string | null>(null)
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'user' as 'user' | 'admin' })
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  // Fetch logs on component mount and set up polling
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setIsLoading(true)
        const response = await getLogs(100, 0)
        if (response?.data?.logs) {
          setLogs(response.data.logs)
        }
      } catch (error) {
        console.error('Error fetching logs:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchLogs()
    const interval = setInterval(fetchLogs, 30000)

    return () => clearInterval(interval)
  }, [])

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await get<User[]>('/admin/users')
      if (response?.status >= 200 && response.status < 300 && response.data) {
        setUsers(Array.isArray(response.data) ? response.data : [])
      }
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }, [])

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers()
    }
  }, [activeTab, fetchUsers])

  // Handle create user
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreateUserError(null)
    setCreateUserSuccess(null)

    if (!newUser.username || !newUser.email || !newUser.password) {
      setCreateUserError('All fields are required')
      return
    }

    try {
      const response = await postJSON('/admin/users/create', {
        username: newUser.username,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role
      })

      if (response?.status >= 200 && response.status < 300) {
        setCreateUserSuccess(`✓ User ${newUser.username} created successfully!`)
        setNewUser({ username: '', email: '', password: '', role: 'user' })
        setTimeout(() => {
          setShowCreateUserModal(false)
          fetchUsers()
        }, 1500)
      } else {
        const msg = getErrorMessage(response?.data) || 'Failed to create user'
        setCreateUserError(msg)
      }
    } catch (err) {
      setCreateUserError(err instanceof Error ? err.message : 'Error creating user')
    }
  }

  // Handle delete user
  const handleDeleteUser = async (email: string) => {
    try {
      const response = await postJSON(`/admin/users/${email}/delete`, {})
      if (response?.status >= 200 && response.status < 300) {
        setUsers(users.filter(u => u.email !== email))
        setDeleteConfirm(null)
      } else {
        alert('Failed to delete user')
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error deleting user')
    }
  }

  // Mock API endpoints for display
  const apiEndpoints = [
    { endpoint: '/admin/logs', method: 'GET', calls: logs.length, lastCalled: 'Now', status: '✓ Normal', avgLatency: '45ms' },
    { endpoint: '/admin/users', method: 'GET', calls: users.length, lastCalled: 'Now', status: '✓ Normal', avgLatency: '23ms' },
    { endpoint: '/token', method: 'POST', calls: logs.filter(l => l.event_type === 'login_success').length, lastCalled: 'Recently', status: '✓ Normal', avgLatency: '89ms' },
  ]

  const filteredLogs = userFilter ? logs.filter((log) => log.username && log.username.toLowerCase().includes(userFilter.toLowerCase())) : logs.slice(0, 50)

  const getActionColor = (action: string): string => {
    if (action && action.includes('allow')) return '#00ff00'
    if (action && action.includes('deny')) return '#ff0000'
    if (action && action.includes('log')) return '#ffaa00'
    return '#7afcff'
  }

  const calculateStats = () => {
    return {
      totalRequests: logs.length,
      allowedRequests: logs.filter((log) => log.decision && log.decision.includes('allow')).length,
      deniedRequests: logs.filter((log) => log.decision && log.decision.includes('deny')).length,
      loggedRequests: logs.filter((log) => log.decision && log.decision.includes('log')).length,
      suspiciousLogs: logs.filter((log) => log.suspicious === 1).length,
    }
  }

  const stats = calculateStats()

  // Generate dynamic alerts based on logs
  const generateAlerts = () => {
    const alerts: Array<{ id: number; severity: 'high' | 'medium' | 'low'; message: string; time: string; status: string }> = []
    
    const suspiciousLogs = logs.filter(l => l.suspicious === 1)
    if (suspiciousLogs.length > 5) {
      alerts.push({
        id: 1,
        severity: 'high',
        message: `${suspiciousLogs.length} suspicious activities detected in the last 24 hours`,
        time: 'Recently',
        status: 'Active'
      })
    }

    const deniedLogs = logs.filter(l => l.decision && l.decision.includes('deny'))
    if (deniedLogs.length > 10) {
      alerts.push({
        id: 2,
        severity: 'medium',
        message: `${deniedLogs.length} blocked requests detected - possible attack pattern`,
        time: 'Recently',
        status: 'Monitoring'
      })
    }

    const failedLogins = logs.filter(l => l.event_type === 'login_failed')
    if (failedLogins.length > 5) {
      alerts.push({
        id: 3,
        severity: 'medium',
        message: `${failedLogins.length} failed login attempts detected`,
        time: 'Recently',
        status: 'Logged'
      })
    }

    if (alerts.length === 0) {
      alerts.push({
        id: 4,
        severity: 'low',
        message: 'All systems operating normally - no security incidents detected',
        time: 'Now',
        status: 'Healthy'
      })
    }

    return alerts.slice(0, 4)
  }

  const alerts = generateAlerts()

  return (
    <div className="admin-dashboard">
      <Header username={username} userRole="admin" onLogout={onLogout} isHomePage={false} onDashboardClick={() => {}} />

      <div className="dashboard-container">
        {/* TAB NAVIGATION */}
        <div className="tab-navigation">
          <button
            className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            className={`tab-button ${activeTab === 'logs' ? 'active' : ''}`}
            onClick={() => setActiveTab('logs')}
          >
            📋 Audit Logs
          </button>
          <button
            className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            👥 Users
          </button>
        </div>

        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-content">
            <h2>Security Overview</h2>

            {/* STATS CARDS */}
            <div className="stats-grid">
              <div className="stat-card">
                <h3>{stats.totalRequests.toLocaleString()}</h3>
                <p>Total Requests</p>
                <p className="stat-subtitle">Last 24 hours</p>
              </div>
              <div className="stat-card">
                <h3 className="stat-value allowed">{stats.allowedRequests.toLocaleString()}</h3>
                <p>Allowed</p>
                <p className="stat-subtitle">{((stats.allowedRequests / stats.totalRequests) * 100).toFixed(1)}% of requests</p>
              </div>
              <div className="stat-card">
                <h3 className="stat-value warned">{stats.loggedRequests.toLocaleString()}</h3>
                <p>Logged (Suspicious)</p>
                <p className="stat-subtitle">{((stats.loggedRequests / stats.totalRequests) * 100).toFixed(1)}% of requests</p>
              </div>
              <div className="stat-card">
                <h3 className="stat-value denied">{stats.deniedRequests.toLocaleString()}</h3>
                <p>Denied (Threats)</p>
                <p className="stat-subtitle">{((stats.deniedRequests / stats.totalRequests) * 100).toFixed(1)}% of requests</p>
              </div>
            </div>

            {/* RISK CHART */}
            <div
              style={{
                background: 'rgba(122, 252, 255, 0.05)',
                border: '1px solid rgba(122, 252, 255, 0.2)',
                borderRadius: '12px',
                padding: '24px',
                marginTop: '32px',
              }}
            >
              <h3 style={{ marginTop: 0, color: 'var(--accent)' }}>Request Distribution</h3>
              <div style={{ display: 'flex', gap: '24px', marginTop: '16px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    ✓ Allowed: {stats.allowedRequests.toLocaleString()}
                  </div>
                  <div style={{ background: 'rgba(0, 255, 0, 0.1)', height: '32px', borderRadius: '4px', border: '1px solid #00ff00', overflow: 'hidden' }}>
                    <div style={{ background: '#00ff00', height: '100%', width: `${stats.totalRequests > 0 ? (stats.allowedRequests / stats.totalRequests) * 100 : 0}%`, minWidth: '4px' }}></div>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    ⚠ Logged: {stats.loggedRequests.toLocaleString()}
                  </div>
                  <div style={{ background: 'rgba(255, 170, 0, 0.1)', height: '32px', borderRadius: '4px', border: '1px solid #ffaa00', overflow: 'hidden' }}>
                    <div style={{ background: '#ffaa00', height: '100%', width: `${stats.totalRequests > 0 ? (stats.loggedRequests / stats.totalRequests) * 100 : 0}%`, minWidth: '4px' }}></div>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    ✕ Denied: {stats.deniedRequests.toLocaleString()}
                  </div>
                  <div style={{ background: 'rgba(255, 0, 0, 0.1)', height: '32px', borderRadius: '4px', border: '1px solid #ff0000', overflow: 'hidden' }}>
                    <div style={{ background: '#ff0000', height: '100%', width: `${stats.totalRequests > 0 ? (stats.deniedRequests / stats.totalRequests) * 100 : 0}%`, minWidth: '4px' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* API ENDPOINTS SECTION */}
            <div style={{ marginTop: '48px' }}>
              <h3 style={{ color: 'var(--accent)' }}>🔌 Top API Endpoints</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {apiEndpoints.map((ep, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '16px',
                    background: 'rgba(122, 252, 255, 0.03)',
                    border: '1px solid rgba(122, 252, 255, 0.1)',
                    borderRadius: '8px',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer'
                  }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.3)'
                      e.currentTarget.style.background = 'rgba(122, 252, 255, 0.08)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.1)'
                      e.currentTarget.style.background = 'rgba(122, 252, 255, 0.03)'
                    }}>
                    <div>
                      <div style={{ fontWeight: '500', color: 'var(--accent)' }}>
                        <code style={{ background: 'rgba(122, 252, 255, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>{ep.endpoint}</code> <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>({ep.method})</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {ep.calls.toLocaleString()} calls • Avg latency: {ep.avgLatency}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '12px', color: 'var(--accent)', marginBottom: '4px', fontWeight: '600' }}>{ep.status}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{ep.lastCalled}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RECENT ALERTS */}
            <div style={{ marginTop: '48px', marginBottom: '32px' }}>
              <h3 style={{ color: 'var(--accent)' }}>⚠️ Security Alerts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {alerts.map((alert) => (
                  <div key={alert.id} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    padding: '16px',
                    background: alert.severity === 'high' ? 'rgba(255, 0, 0, 0.05)' : alert.severity === 'medium' ? 'rgba(255, 170, 0, 0.05)' : 'rgba(122, 252, 255, 0.03)',
                    border: alert.severity === 'high' ? '1px solid rgba(255, 0, 0, 0.2)' : alert.severity === 'medium' ? '1px solid rgba(255, 170, 0, 0.2)' : '1px solid rgba(122, 252, 255, 0.1)',
                    borderRadius: '8px',
                    transition: 'all 0.3s ease'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '12px',
                        fontWeight: '600',
                        textTransform: 'uppercase',
                        color: alert.severity === 'high' ? '#ff0000' : alert.severity === 'medium' ? '#ffaa00' : '#7afcff',
                        marginBottom: '6px'
                      }}>🚨 {alert.severity}</div>
                      <div style={{ color: 'var(--text-primary)', marginBottom: '4px', lineHeight: '1.5' }}>{alert.message}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>⏱️ {alert.time}</div>
                    </div>
                    <div style={{
                      fontSize: '12px',
                      color: alert.status.includes('Reviewed') ? '#00ff00' : alert.status.includes('blocked') || alert.status.includes('Blocked') ? '#ff0000' : '#ffaa00',
                      whiteSpace: 'nowrap',
                      marginLeft: '16px',
                      padding: '6px 12px',
                      background: alert.status.includes('Reviewed') ? 'rgba(0, 255, 0, 0.1)' : alert.status.includes('blocked') || alert.status.includes('Blocked') ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 170, 0, 0.1)',
                      borderRadius: '4px',
                      fontWeight: '600'
                    }}>{alert.status}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LOGS TAB */}
        {activeTab === 'logs' && (
          <div className="logs-content">
            <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>📋 Audit Logs</h2>

            {/* LOG FILTER */}
            <div style={{ marginBottom: '24px', display: 'flex', gap: '12px', alignItems: 'center' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Filter by User:</label>
              <input
                type="text"
                value={userFilter}
                onChange={(e) => setUserFilter(e.target.value)}
                placeholder="Enter user ID (e.g., user_001)"
                style={{
                  padding: '8px 12px',
                  background: 'rgba(122, 252, 255, 0.05)',
                  border: '1px solid rgba(122, 252, 255, 0.2)',
                  borderRadius: '4px',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  flex: 1,
                  maxWidth: '300px'
                }}
              />
              {userFilter && (
                <button
                  onClick={() => setUserFilter('')}
                  style={{
                    padding: '8px 12px',
                    background: 'rgba(122, 252, 255, 0.1)',
                    border: '1px solid rgba(122, 252, 255, 0.2)',
                    borderRadius: '4px',
                    color: 'var(--accent)',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            {/* LOG ENTRIES */}
            {isLoading ? (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px' }}>Loading logs...</p>
            ) : filteredLogs.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filteredLogs.map((log, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 16px',
                      background: 'rgba(122, 252, 255, 0.03)',
                      border: '1px solid rgba(122, 252, 255, 0.1)',
                      borderRadius: '6px',
                      fontSize: '13px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(122, 252, 255, 0.08)'
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.2)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(122, 252, 255, 0.03)'
                      e.currentTarget.style.borderColor = 'rgba(122, 252, 255, 0.1)'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: '500' }}>
                        <code style={{ background: 'rgba(122, 252, 255, 0.1)', padding: '2px 6px', borderRadius: '3px' }}>
                            {log.username || 'Unknown User'}
                        </code> → <code style={{ background: 'rgba(122, 252, 255, 0.1)', padding: '2px 6px', borderRadius: '3px' }}>
                          {log.endpoint || 'Unknown Endpoint'}
                        </code>
                      </div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '11px', marginTop: '4px' }}>
                        Risk: {log.risk_score || 0}/100 • {log.timestamp || new Date().toISOString()}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '6px 12px',
                        background: getActionColor(log.decision),
                        color: '#05060a',
                        borderRadius: '4px',
                        fontWeight: '600',
                        fontSize: '11px',
                        textTransform: 'uppercase',
                        marginLeft: '12px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {log.decision || 'unknown'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '32px' }}>
                {userFilter ? 'No logs found for this user' : 'No logs available'}
              </p>
            )}
          </div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="users-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>👥 User Management</h2>
              <button
                onClick={() => {
                  setShowCreateUserModal(true)
                  setCreateUserError(null)
                  setCreateUserSuccess(null)
                }}
                style={{
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #7afcff 0%, #9b5cff 100%)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '14px',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(122, 252, 255, 0.4)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                + Create User
              </button>
            </div>

            {/* CREATE USER MODAL */}
            {showCreateUserModal && (
              <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'rgba(0, 0, 0, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000
              }} onClick={() => setShowCreateUserModal(false)}>
                <div style={{
                  background: 'rgba(15, 15, 26, 0.95)',
                  border: '1px solid rgba(122, 252, 255, 0.2)',
                  borderRadius: '12px',
                  padding: '32px',
                  maxWidth: '400px',
                  width: '90%',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)'
                }} onClick={(e) => e.stopPropagation()}>
                  <h3 style={{ marginTop: 0, color: 'var(--accent)', marginBottom: '20px' }}>Create New User</h3>

                  {createUserError && (
                    <div style={{
                      background: 'rgba(220, 53, 69, 0.2)',
                      border: '1px solid rgba(220, 53, 69, 0.5)',
                      color: '#ff6b6b',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      marginBottom: '16px',
                      fontSize: '14px'
                    }}>
                      {createUserError}
                    </div>
                  )}

                  {createUserSuccess && (
                    <div style={{
                      background: 'rgba(0, 255, 0, 0.1)',
                      border: '1px solid rgba(0, 255, 0, 0.3)',
                      color: '#00ff00',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      marginBottom: '16px',
                      fontSize: '14px'
                    }}>
                      {createUserSuccess}
                    </div>
                  )}

                  <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>Username</label>
                      <input
                        type="text"
                        value={newUser.username}
                        onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                        placeholder="Enter username"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          background: 'rgba(122, 252, 255, 0.05)',
                          border: '1px solid rgba(122, 252, 255, 0.2)',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>Email</label>
                      <input
                        type="email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                        placeholder="Enter email"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          background: 'rgba(122, 252, 255, 0.05)',
                          border: '1px solid rgba(122, 252, 255, 0.2)',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>Password</label>
                      <input
                        type="password"
                        value={newUser.password}
                        onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                        placeholder="Enter password"
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          background: 'rgba(122, 252, 255, 0.05)',
                          border: '1px solid rgba(122, 252, 255, 0.2)',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-primary)', fontSize: '14px', fontWeight: '500' }}>Role</label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'user' | 'admin' })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          background: 'rgba(122, 252, 255, 0.05)',
                          border: '1px solid rgba(122, 252, 255, 0.2)',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                          fontSize: '14px',
                          boxSizing: 'border-box',
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="user" style={{ background: '#0f0f1a' }}>User</option>
                        <option value="admin" style={{ background: '#0f0f1a' }}>Admin</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                      <button
                        type="submit"
                        style={{
                          flex: 1,
                          padding: '10px 16px',
                          background: 'linear-gradient(135deg, #7afcff 0%, #9b5cff 100%)',
                          color: '#000',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '14px'
                        }}
                      >
                        Create User
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCreateUserModal(false)}
                        style={{
                          flex: 1,
                          padding: '10px 16px',
                          background: 'rgba(122, 252, 255, 0.1)',
                          color: 'var(--text-primary)',
                          border: '1px solid rgba(122, 252, 255, 0.2)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: '600',
                          fontSize: '14px'
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* USERS TABLE */}
            <div style={{
              overflowX: 'auto',
              border: '1px solid rgba(122, 252, 255, 0.1)',
              borderRadius: '8px',
              marginTop: '24px'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px'
              }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid rgba(122, 252, 255, 0.2)', backgroundColor: 'rgba(122, 252, 255, 0.03)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: 'var(--accent)' }}>Username</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: 'var(--accent)' }}>Email</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: 'var(--accent)' }}>Role</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontWeight: '600', color: 'var(--accent)' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.length > 0 ? (
                    users.map((user) => (
                      <tr key={user.email} style={{ borderBottom: '1px solid rgba(122, 252, 255, 0.05)', transition: 'background 0.2s ease' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(122, 252, 255, 0.03)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '12px', color: 'var(--text-primary)' }}>
                          <code style={{ background: 'rgba(122, 252, 255, 0.1)', padding: '4px 8px', borderRadius: '3px' }}>{user.username}</code>
                        </td>
                        <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{user.email}</td>
                        <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>
                          <span style={{
                            background: user.role === 'admin' ? 'rgba(122, 252, 255, 0.2)' : 'rgba(122, 252, 255, 0.1)',
                            color: user.role === 'admin' ? '#7afcff' : '#7afcff',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>{user.role}</span>
                        </td>
                        <td style={{ padding: '12px' }}>
                          {deleteConfirm === user.email ? (
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                onClick={() => handleDeleteUser(user.email)}
                                style={{
                                  padding: '4px 8px',
                                  background: '#ff0000',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                Confirm
                              </button>
                              <button
                                onClick={() => setDeleteConfirm(null)}
                                style={{
                                  padding: '4px 8px',
                                  background: 'rgba(122, 252, 255, 0.1)',
                                  color: 'var(--text-primary)',
                                  border: '1px solid rgba(122, 252, 255, 0.2)',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '12px'
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirm(user.email)}
                              style={{
                                padding: '4px 8px',
                                background: 'rgba(255, 0, 0, 0.1)',
                                color: '#ff0000',
                                border: '1px solid rgba(255, 0, 0, 0.3)',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: '600'
                              }}
                            >
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ padding: '32px 12px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        {isLoading ? 'Loading users...' : 'No users found'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
