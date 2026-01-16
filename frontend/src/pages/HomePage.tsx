import Header from '../components/Header'
import Footer from '../components/Footer'
import { useState, useEffect } from 'react'

interface HomePageProps {
  isLoggedIn?: boolean
  username?: string | null
  userRole?: string | null
  onLogout?: () => void
  onLoginClick?: () => void
  onRegisterClick?: () => void
  onDashboardClick?: () => void
}

interface AnimatedStat {
  label: string
  value: number
  suffix?: string
  trend: string
}

const CounterAnimation = ({ targetValue, suffix = '', duration = 2 }: { targetValue: number; suffix?: string; duration?: number }) => {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const increment = targetValue / (duration * 60)
    const timer = setInterval(() => {
      start += increment
      if (start >= targetValue) {
        setCount(targetValue)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)

    return () => clearInterval(timer)
  }, [targetValue, duration])

  const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K'
    return num.toString()
  }

  return <>{formatNumber(count)}{suffix}</>
}

export default function HomePage({ isLoggedIn = false, username, userRole, onLogout, onLoginClick, onRegisterClick, onDashboardClick }: HomePageProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  const handleCTA = () => {
    if (onRegisterClick) {
      onRegisterClick()
    }
  }

  const isAdmin = userRole === 'admin'

  const securityStats: AnimatedStat[] = [
    { label: 'Threats Blocked Daily', value: 15847, trend: '↑ 23% this week' },
    { label: 'Active Users', value: 8642, trend: '→ Stable' },
    { label: 'API Calls Protected', value: 2400000000, suffix: '+', trend: '↑ Real-time' }
  ]

  const testimonials = [
    {
      stars: '★★★★★',
      text: '"Caught a sophisticated breach attempt in 47 seconds. AccessGuard paid for itself on day one."',
      author: 'Sarah Chen',
      role: 'CISO, TechCorp (500+ employees)',
      avatar: '📱'
    },
    {
      stars: '★★★★★',
      text: '"Reduced our incident response time from 6 hours to 12 minutes. This is the security tool we\'ve been waiting for."',
      author: 'James Rodriguez',
      role: 'VP Security, FinanceHub',
      avatar: '🏦'
    },
    {
      stars: '★★★★★',
      text: '"Finally, a security solution built for modern distributed systems. Our compliance audits are now trivial."',
      author: 'Emily Watson',
      role: 'Engineering Director, CloudScale',
      avatar: '☁️'
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 5000)

    return () => clearInterval(interval)
  }, [testimonials.length])

  return (
    <div className="home-page">
      <Header 
        username={isLoggedIn ? username : null}
        userRole={isLoggedIn ? userRole : null}
        onLogout={onLogout}
        onLoginClick={onLoginClick}
        onRegisterClick={onRegisterClick}
        onDashboardClick={onDashboardClick}
        isHomePage={true}
      />

      {/* ===== LOGGED IN USER WELCOME SECTION ===== */}
      {isLoggedIn && (
        <section style={{
          background: 'linear-gradient(135deg, rgba(122, 252, 255, 0.1) 0%, rgba(155, 92, 255, 0.1) 100%)',
          borderBottom: '1px solid rgba(122, 252, 255, 0.2)',
          padding: '32px 20px',
          textAlign: 'center'
        }}>
          <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>Welcome back, {username}! 👋</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
            {isAdmin ? 'You have admin access to manage system settings, users, and view comprehensive audit logs.' : 'Access your dashboard to view profile information and API documentation.'}
          </p>
          <button
            onClick={onDashboardClick}
            style={{
              padding: '12px 28px',
              background: 'linear-gradient(135deg, #7afcff 0%, #9b5cff 100%)',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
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
            {isAdmin ? '⚙️ Go to Admin Dashboard' : '📊 Go to My Dashboard'}
          </button>
        </section>
      )}

      {/* ===== HERO SECTION ===== */}
      <section className="hero-premium" id="hero">
        <div className="hero-content-premium">
          <div className="hero-badge">
            <span>🚀 Now Available • Enterprise-Ready</span>
          </div>
          <h1 className="hero-title">Zero-Trust API Security<br/>That Just Works</h1>
          <p className="hero-subtitle">
            Protect every API request with intelligent risk assessment. Enterprise-grade security without the complexity.
          </p>
          {!isLoggedIn && (
            <div className="hero-cta-premium">
              <button className="btn btn-primary btn-large" onClick={handleCTA}>Get Started Free</button>
              <button className="btn btn-secondary-light btn-large" onClick={() => window.open('http://localhost:8080/docs', '_blank')}>
                View Docs
              </button>
            </div>
          )}
          {!isLoggedIn && (
            <div className="hero-trust-badges">
              <div className="trust-item">
                <span className="trust-icon">✓</span>
                <span>14-day free trial</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon">✓</span>
                <span>No credit card needed</span>
              </div>
              <div className="trust-item">
                <span className="trust-icon">✓</span>
                <span>24/7 support</span>
              </div>
            </div>
          )}
        </div>
        <div className="hero-visual">
          <div className="hero-graphic">
            <div className="security-circle">🔐</div>
            <div className="flow-line"></div>
          </div>
        </div>
      </section>

      {/* ===== PROBLEM SECTION ===== */}
      <section id="problems" className="section-container">
        <div className="section-wrapper">
          <h2 className="section-title">The Security Problem Your Team Faces</h2>
          <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔓</div>
            <h3>Internal Threats Bypass Firewalls</h3>
            <p>Compromised accounts, insider threats, and stolen credentials access your APIs without triggering traditional defenses.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">⏱️</div>
            <h3>Manual Controls Don't Scale</h3>
            <p>Managing roles and permissions manually is slow, error-prone, and impossible to maintain as your infrastructure grows.</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👁️</div>
            <h3>Invisible Until Too Late</h3>
            <p>You can't see what's happening with your APIs. Breaches go undetected for weeks—if you discover them at all.</p>
          </div>
        </div>        </div>      </section>

      {/* ===== SOLUTION: HOW IT WORKS ===== */}
      <section className="section-container" id="how-it-works">
        <div className="section-wrapper">
          <h2 className="section-title">How AccessGuard Works</h2>
          <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">1</div>
            <h3>Authenticate Every Request</h3>
            <p>JWT cryptography + token verification. Every request—no exceptions—must prove its identity before touching your APIs.</p>
          </div>

          <div className="step-card">
            <div className="step-number">2</div>
            <h3>Real-Time Risk Scoring</h3>
            <p>AI engine analyzes 15+ factors: user behavior, IP reputation, endpoint sensitivity, time patterns, and known threats. Risk score in &lt;100ms.</p>
          </div>

          <div className="step-card">
            <div className="step-number">3</div>
            <h3>Intelligent Access Decisions</h3>
            <p>Allow safe requests, log suspicious activity, block confirmed threats. Adaptive rules that learn from your traffic patterns.</p>
          </div>
        </div>
        </div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="section-container">
        <div className="section-wrapper">
          <h2 className="section-title">AccessGuard in Action</h2>
          <div className="stats-grid">
          {securityStats.map((stat, idx) => (
            <div key={idx} className="stat-card stat-card-animated">
              <div className="stat-number">
                <CounterAnimation targetValue={stat.value} suffix={stat.suffix} duration={2} />
              </div>
              <div className="stat-label">{stat.label}</div>
              <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--accent)' }}>{stat.trend}</p>
            </div>
          ))}
          <div className="stat-card stat-card-animated">
            <div className="stat-number">99.99%</div>
            <div className="stat-label">Uptime SLA</div>
            <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--accent)' }}>Battle-tested</p>
          </div>
        </div>
        </div>
      </section>

      {/* ===== KEY BENEFITS (3 COLUMN GRID) ===== */}
      <section className="section-container">
        <div className="section-wrapper">
          <h2 className="section-title">Why Choose AccessGuard?</h2>
          <div className="benefits-grid">
          <div className="benefit-item">
            <div className="benefit-icon">⚡</div>
            <h3>Real-Time Detection</h3>
            <p>AI-powered anomaly detection identifies threats in milliseconds before damage occurs.</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🎯</div>
            <h3>Zero-Trust by Default</h3>
            <p>Every request verified. No exceptions. Complete visibility into every API interaction.</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">📊</div>
            <h3>Complete Audit Trail</h3>
            <p>Immutable logs for compliance. Real-time dashboards for visibility and accountability.</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🔧</div>
            <h3>Easy Integration</h3>
            <p>Deploy in minutes. No code changes required. Works with existing infrastructure.</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">📈</div>
            <h3>Scales Automatically</h3>
            <p>Handle billions of API requests. Consistent performance at any scale.</p>
          </div>

          <div className="benefit-item">
            <div className="benefit-icon">🛡️</div>
            <h3>Adaptive Security</h3>
            <p>Machine learning continuously improves. Security that learns from your traffic.</p>
          </div>
        </div>
        </div>
      </section>

      {/* ===== TESTIMONIALS SECTION ===== */}
      <section className="section-container" id="testimonials">
        <div className="section-wrapper">
          <h2 className="section-title">Trusted by Security Leaders</h2>
          <div className="testimonials-carousel">
          <div className="carousel-container">
            {testimonials.map((testimonial, idx) => (
              <div 
                key={idx}
                className={`testimonial-card carousel-slide ${activeTestimonial === idx ? 'active' : ''}`}
                style={{
                  opacity: activeTestimonial === idx ? 1 : 0,
                  pointerEvents: activeTestimonial === idx ? 'auto' : 'none'
                }}
              >
                <div className="testimonial-stars">{testimonial.stars}</div>
                <p className="testimonial-text">{testimonial.text}</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{testimonial.avatar}</div>
                  <div className="testimonial-info">
                    <h4>{testimonial.author}</h4>
                    <p>{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="carousel-dots">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                className={`dot ${activeTestimonial === idx ? 'active' : ''}`}
                onClick={() => setActiveTestimonial(idx)}
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  border: 'none',
                  cursor: 'pointer',
                  background: activeTestimonial === idx ? 'var(--accent)' : 'rgba(122, 252, 255, 0.2)',
                  transition: 'all 0.3s ease'
                }}
              />
            ))}
          </div>
        </div>        </div>      </section>

      {/* ===== PRICING SECTION ===== */}
      <section className="section-container" id="pricing">
        <div className="section-wrapper">
          <h2 className="section-title">Simple, Transparent Pricing</h2>
          <p className="pricing-subtitle">Choose the plan that fits your needs</p>
          <div className="pricing-grid">
          <div className="pricing-card">
            <div className="pricing-badge">FREE</div>
            <h3>Startup</h3>
            <div className="pricing-amount">$0<span>/month</span></div>
            <p className="pricing-description">Perfect for getting started</p>
            
            <ul className="pricing-features">
              <li>✓ Up to 100K API calls</li>
              <li>✓ Basic risk scoring</li>
              <li>✓ Email support</li>
              <li>✗ Advanced analytics</li>
              <li>✗ Custom integrations</li>
            </ul>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={handleCTA}>Get Started</button>
          </div>

          <div className="pricing-card pricing-card-featured">
            <div className="pricing-badge-popular">POPULAR</div>
            <h3>Professional</h3>
            <div className="pricing-amount">$499<span>/month</span></div>
            <p className="pricing-description">For growing teams</p>
            
            <ul className="pricing-features">
              <li>✓ 50M API calls</li>
              <li>✓ Advanced AI scoring</li>
              <li>✓ Priority support</li>
              <li>✓ Custom integrations</li>
              <li>✓ Advanced analytics</li>
            </ul>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleCTA}>Start Free Trial</button>
          </div>

          <div className="pricing-card">
            <div className="pricing-badge">ENTERPRISE</div>
            <h3>Enterprise</h3>
            <div className="pricing-amount">Custom</div>
            <p className="pricing-description">Unlimited scale</p>
            
            <ul className="pricing-features">
              <li>✓ Unlimited API calls</li>
              <li>✓ Premium support (1h SLA)</li>
              <li>✓ Dedicated account manager</li>
              <li>✓ On-premises option</li>
              <li>✓ Custom SLA</li>
            </ul>
            <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => window.open('mailto:sales@accessguard.io')}>Contact Sales</button>
          </div>
        </div>        </div>      </section>

      {/* ===== FINAL CTA SECTION ===== */}
      <section className="final-cta-section section-container">
        <div className="final-cta-wrapper">
          <h2>Ready to Secure Your APIs?</h2>
          <p>Join thousands of companies protecting their API infrastructure with AccessGuard.</p>
          <div className="cta-buttons">
            <button className="btn btn-primary btn-large" onClick={handleCTA}>Start Free Trial</button>
            <button className="btn btn-secondary btn-large" onClick={() => window.open('http://localhost:8080/docs', '_blank')}>View Documentation</button>
          </div>
          <p className="cta-footer-text">✓ 14-day free trial • ✓ No credit card • ✓ 24/7 support</p>
        </div>
        <div className="cta-features">
          <div className="cta-feature">
            <div className="cta-number">8,600+</div>
            <div className="cta-label">Companies Protected</div>
          </div>
          <div className="cta-feature">
            <div className="cta-number">2B+</div>
            <div className="cta-label">API Calls/Day</div>
          </div>
          <div className="cta-feature">
            <div className="cta-number">47ms</div>
            <div className="cta-label">Avg Detection Time</div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
