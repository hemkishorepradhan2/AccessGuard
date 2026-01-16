import { useEffect, useState, useRef } from 'react'
import { postJSON, getLogs, type AuditLog } from './api'

interface RiskMeterProps {
  score: number
}

interface DecisionBadgeProps {
  decision: string | null
}

interface RequestStats {
  total: number
  denied: number
  allowed: number
  logged: number
}

function RiskMeter({ score }: RiskMeterProps) {
  const color = score > 70 ? '#ff2e63' : score > 40 ? '#ffd66b' : '#7afcff'
  const label = score > 70 ? 'CRITICAL' : score > 40 ? 'WARNING' : 'SAFE'
  return (
    <div className="panel risk-meter-panel">
      <div className="panel-header">
        <h4>Live Risk Level</h4>
        <div className="risk-badge" style={{ background: color }}>{label}</div>
      </div>
      <div className="meter-bg">
        <div className="meter-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <div className="meter-label">{score}/100</div>
    </div>
  )
}

function DecisionBadge({ decision }: DecisionBadgeProps) {
  if (!decision) return null
  const badges: Record<string, { bg: string; text: string }> = {
    'allow': { bg: '#10b981', text: '✓ Allow' },
    'allow+log': { bg: '#f59e0b', text: '⚠ Log' },
    'deny': { bg: '#ef4444', text: '✕ Deny' }
  }
  const badge = badges[decision.toLowerCase()] || badges['allow']
  return (
    <span className="decision-badge" style={{ background: badge.bg }}>
      {badge.text}
    </span>
  )
}

export default function Dashboard() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [score, setScore] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<'home' | 'admin'>('home')
  const streamRef = useRef<AuditLog[]>([])
  const [uName, setUName] = useState('')
  const [uEmail, setUEmail] = useState('')
  const [uPass, setUPass] = useState('')
  const [uRole, setURole] = useState('user')
  const [adminMsg, setAdminMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [requestStats, setRequestStats] = useState<RequestStats>({ total: 0, denied: 0, allowed: 0, logged: 0 })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isMountedRef = useRef(true)
  const isLoadingRef = useRef(false)

  async function fetchLogs() {
    // Prevent duplicate requests using ref (not state)
    if (isLoadingRef.current) return
    
    try {
      isLoadingRef.current = true
      setIsLoading(true)
      const resp = await getLogs(100, 0)
      
      // Only update state if component is still mounted
      if (!isMountedRef.current) return
      
      if (resp && resp.status >= 200 && resp.status < 300 && resp.data && resp.data.logs) {
        setError(null)
        setLogs(resp.data.logs)
        streamRef.current = resp.data.logs.slice(0, 50)
        const max = resp.data.logs.reduce((m: number, r: AuditLog) => Math.max(m, r.risk_score || 0), 0)
        setScore(max)
        setLastUpdate(new Date())
        
        // Calculate stats
        const stats: RequestStats = {
          total: resp.data.logs.length,
          denied: resp.data.logs.filter((l: AuditLog) => l.decision === 'deny').length,
          allowed: resp.data.logs.filter((l: AuditLog) => l.decision === 'allow').length,
          logged: resp.data.logs.filter((l: AuditLog) => l.decision === 'allow+log').length,
        }
        setRequestStats(stats)
      } else {
        const errorMsg = (resp && resp.data && ((resp.data as unknown as Record<string, unknown>).detail || (resp.data as unknown as Record<string, unknown>).error)) || `Status ${resp?.status}`
        setError(String(errorMsg) || 'Unknown error')
        setLogs([])
      }
    } catch (e) {
      console.error(e)
      if (isMountedRef.current) {
        setError(e instanceof Error ? e.message : 'Unknown error')
      }
    } finally {
      isLoadingRef.current = false
      if (isMountedRef.current) {
        setIsLoading(false)
      }
    }
  }

  // Setup polling interval - ONLY ONCE on mount
  useEffect(() => {
    isMountedRef.current = true
    
    // Immediate first fetch
    fetchLogs()
    
    // Setup polling interval - 30 seconds (reduced from 10 to prevent excessive requests)
    const interval = setInterval(() => {
      fetchLogs()
    }, 30000)
    
    pollingIntervalRef.current = interval
    
    // Handle visibility change - pause polling when tab not active
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Tab is hidden - clear interval
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
          pollingIntervalRef.current = null
        }
      } else {
        // Tab is visible - restart polling
        if (!pollingIntervalRef.current) {
          fetchLogs()
          const newInterval = setInterval(() => {
            fetchLogs()
          }, 30000)
          pollingIntervalRef.current = newInterval
        }
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    // Cleanup on unmount
    return () => {
      isMountedRef.current = false
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
        pollingIntervalRef.current = null
      }
    }
  }, []) // Empty dependency - setup only once

  const recent = logs.slice(0, 30)

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>🔐 AccessGuard Control Panel</h1>
          <div className="header-stats">
            <div className="stat-item">
              <span className="stat-label">Total Requests</span>
              <span className="stat-value">{requestStats.total}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Allowed</span>
              <span className="stat-value allowed">{requestStats.allowed}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Logged</span>
              <span className="stat-value warned">{requestStats.logged}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Denied</span>
              <span className="stat-value denied">{requestStats.denied}</span>
            </div>
            {lastUpdate && (
              <div className="stat-item">
                <span className="stat-label">Last Update</span>
                <span className="stat-value">{lastUpdate.toLocaleTimeString()}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        {/* Sidebar */}
        <div className="sidebar">
          <RiskMeter score={score} />
          
          <div className="panel">
            <h4>⚠️ Suspicious Activity</h4>
            <div className="alerts-container">
              {logs.filter(l => l.suspicious).length === 0 ? (
                <div className="no-alerts">All Clear</div>
              ) : logs.filter(l => l.suspicious).slice(0, 8).map(a => (
                <div key={a.id} className="alert-item">
                  <div className="alert-icon">🚨</div>
                  <div className="alert-content">
                    <strong>{a.username || 'Unknown'}</strong>
                    <small>{a.endpoint}</small>
                  </div>
                  <DecisionBadge decision={a.decision} />
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <h4>📊 Decision Distribution</h4>
            <div className="distribution">
              <div className="dist-item">
                <div className="dist-bar allow">
                  <div className="dist-fill" style={{width: `${requestStats.allowed > 0 ? (requestStats.allowed / requestStats.total) * 100 : 0}%`}}></div>
                </div>
                <span>Allow: {requestStats.allowed}</span>
              </div>
              <div className="dist-item">
                <div className="dist-bar warn">
                  <div className="dist-fill" style={{width: `${requestStats.logged > 0 ? (requestStats.logged / requestStats.total) * 100 : 0}%`}}></div>
                </div>
                <span>Logged: {requestStats.logged}</span>
              </div>
              <div className="dist-item">
                <div className="dist-bar deny">
                  <div className="dist-fill" style={{width: `${requestStats.denied > 0 ? (requestStats.denied / requestStats.total) * 100 : 0}%`}}></div>
                </div>
                <span>Deny: {requestStats.denied}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="main-content">
          {/* Tab Navigation */}
          <div className="tab-nav">
            <button 
              className={`tab-btn ${tab === 'home' ? 'active' : ''}`}
              onClick={() => setTab('home')}
            >
              📊 Dashboard
            </button>
            <button 
              className={`tab-btn ${tab === 'admin' ? 'active' : ''}`}
              onClick={() => setTab('admin')}
            >
              ⚙️ Admin
            </button>
          </div>

          {/* Home Tab */}
          {tab === 'home' && (
            <div className="tab-content">
              <div className="panel">
                <div className="panel-header">
                  <h3>📡 Live Request Stream</h3>
                  <button 
                    type="button"
                    className="refresh-btn"
                    onClick={() => {
                      if (!isLoading) fetchLogs()
                    }}
                    disabled={isLoading}
                    title="Refresh logs"
                  >
                    {isLoading ? '⟳' : '🔄'}
                  </button>
                </div>
                <div className="stream-container">
                  {recent.length === 0 ? (
                    <div className="empty-state">No requests yet</div>
                  ) : recent.map((l: AuditLog) => (
                    <div key={l.id} className={`stream-row ${l.decision?.toLowerCase()}`}>
                      <div className="stream-icon">📨</div>
                      <div className="stream-content">
                        <div className="stream-main">
                          <strong>{l.username || '—'}</strong>
                          <span className="badge">{String((l as unknown as Record<string, unknown>).role || 'n/a')}</span>
                        </div>
                        <div className="stream-endpoint">{l.endpoint}</div>
                        {l.details && <div className="stream-details">{l.details}</div>}
                      </div>
                      <div className="stream-stats">
                        <div className="risk-score" style={{color: l.risk_score > 70 ? '#ff2e63' : l.risk_score > 40 ? '#ffd66b' : '#7afcff'}}>
                          {l.risk_score}
                        </div>
                        <DecisionBadge decision={l.decision} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <div className="panel-header">
                  <h3>📈 Risk Trends (Last 30 Requests)</h3>
                </div>
                <div className="chart-container">
                  <svg width="100%" height="150" className="trend-chart">
                    {/* Grid lines */}
                    <line x1="0" y1="30" x2="100%" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5"/>
                    <line x1="0" y1="60" x2="100%" y2="60" stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5"/>
                    <line x1="0" y1="90" x2="100%" y2="90" stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5"/>
                    <line x1="0" y1="120" x2="100%" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="5,5"/>
                    
                    {/* Bars */}
                    {logs.slice(0, 30).map((p: AuditLog, i: number) => {
                      const h = Math.min(120, p.risk_score || 0)
                      const x = (i / 30) * 100
                      const color = p.risk_score > 70 ? '#ff2e63' : p.risk_score > 40 ? '#ffd66b' : '#7afcff'
                      return (
                        <g key={i}>
                          <rect x={`${x}%`} y={150 - h} width={`${100 / 30}%`} height={h} fill={color} opacity="0.7" />
                        </g>
                      )
                    })}
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Admin Tab */}
          {tab === 'admin' && (
            <div className="tab-content">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16 }}>
                {/* Create User Form */}
                <div className="panel">
                  <div className="panel-header">
                    <h3>➕ Create New User</h3>
                  </div>
                  
                  <form className="form-group" onSubmit={(e) => e.preventDefault()}>
                    <div className="form-field">
                      <label htmlFor="username">Username</label>
                      <input 
                        id="username"
                        type="text"
                        placeholder="Enter username"
                        value={uName} 
                        onChange={(e) => setUName(e.target.value)} 
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="email">Email</label>
                      <input 
                        id="email"
                        type="email"
                        placeholder="user@example.com"
                        value={uEmail} 
                        onChange={(e) => setUEmail(e.target.value)} 
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="password">Password</label>
                      <input 
                        id="password"
                        type="password"
                        placeholder="Strong password"
                        value={uPass} 
                        onChange={(e) => setUPass(e.target.value)} 
                      />
                    </div>

                    <div className="form-field">
                      <label htmlFor="role">Role</label>
                      <select id="role" value={uRole} onChange={(e) => setURole(e.target.value)}>
                        <option value="user">👤 User</option>
                        <option value="admin">👑 Admin</option>
                      </select>
                    </div>

                    <button 
                      type="button"
                      className="btn-primary"
                      disabled={isSubmitting}
                      onClick={async () => {
                        setAdminMsg(null)
                        
                        // Prevent duplicate submissions
                        if (isSubmitting) return
                        
                        if (!uName || !uEmail || !uPass) {
                          setAdminMsg('Please fill all fields')
                          return
                        }
                        
                        try {
                          setIsSubmitting(true)
                          const resp = await postJSON<Record<string, unknown>>('/admin/users/create', { 
                            username: uName, 
                            email: uEmail, 
                            password: uPass, 
                            role: uRole 
                          })
                          
                          if (resp && resp.status >= 200 && resp.status < 300 && resp.data && resp.data.id) {
                            setAdminMsg(`✓ Created ${resp.data.username} (ID: ${resp.data.id})`)
                            setUName('')
                            setUEmail('')
                            setUPass('')
                            setURole('user')
                            // DO NOT call fetchLogs() - let polling pick it up
                          } else {
                            setAdminMsg(`✗ ${(resp && resp.data && ((resp.data as unknown as Record<string, unknown>).detail || (resp.data as unknown as Record<string, unknown>).error)) || `Error: ${resp && resp.status}`}`)
                          }
                        } catch (err) {
                          setAdminMsg(`✗ ${err instanceof Error ? err.message : 'Unknown error'}`)
                        } finally {
                          setIsSubmitting(false)
                        }
                      }}
                    >
                      {isSubmitting ? '⟳ Creating...' : 'Create User'}
                    </button>

                    {adminMsg && (
                      <div className={`message ${adminMsg.startsWith('✓') ? 'success' : 'error'}`}>
                        {adminMsg}
                      </div>
                    )}
                  </form>
                </div>

                {/* Audit Logs Table */}
                <div className="panel">
                  <div className="panel-header">
                    <h3>📋 Audit Logs</h3>
                    <button 
                      type="button"
                      className="refresh-btn"
                      onClick={() => {
                        if (!isLoading) fetchLogs()
                      }}
                      disabled={isLoading}
                      title="Refresh logs"
                    >
                      {isLoading ? '⟳' : '🔄'}
                    </button>
                  </div>
                  
                  {error && <div className="error-message">{error}</div>}
                  
                  <div className="table-container">
                    <table className="logs-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>User</th>
                          <th>Event</th>
                          <th>Endpoint</th>
                          <th>Risk</th>
                          <th>Decision</th>
                          <th>IP</th>
                          <th>Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {logs.length === 0 ? (
                          <tr><td colSpan={8} style={{textAlign: 'center', padding: '20px'}}>No logs available</td></tr>
                        ) : logs.map((l: AuditLog) => (
                          <tr key={l.id} className={`log-row ${l.suspicious ? 'suspicious' : ''}`}>
                            <td>{l.id}</td>
                            <td><strong>{l.username}</strong></td>
                            <td className="event-type">{l.event_type}</td>
                            <td className="endpoint">{l.endpoint}</td>
                            <td className="risk-cell" style={{color: l.risk_score > 70 ? '#ff2e63' : l.risk_score > 40 ? '#ffd66b' : '#7afcff'}}>
                              {l.risk_score}
                            </td>
                            <td><DecisionBadge decision={l.decision} /></td>
                            <td className="ip">{l.ip || '—'}</td>
                            <td className="time">{l.timestamp ? new Date(l.timestamp).toLocaleTimeString() : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="floating-status">
        <span>🔐 AccessGuard Zero-Trust Active</span>
        {isLoading && <span className="pulse">●</span>}
      </div>
    </div>
  )
}
