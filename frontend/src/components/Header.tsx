import { useState } from 'react'

interface HeaderProps {
  username?: string | null
  userRole?: string | null
  onLogout?: () => void
  onLoginClick?: () => void
  onRegisterClick?: () => void
  onDashboardClick?: () => void
  isHomePage?: boolean
}

export default function Header({ 
  username, 
  userRole, 
  onLogout, 
  onLoginClick, 
  onRegisterClick, 
  onDashboardClick, 
  isHomePage = true 
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogoClick = () => {
    setMobileMenuOpen(false)
    if (isHomePage) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      window.location.href = '/'
    }
  }

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false)
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleLoginClick = () => {
    setMobileMenuOpen(false)
    onLoginClick?.()
  }

  const handleRegisterClick = () => {
    setMobileMenuOpen(false)
    onRegisterClick?.()
  }

  const handleDashboardClick = () => {
    setMobileMenuOpen(false)
    onDashboardClick?.()
  }

  const handleLogout = () => {
    setMobileMenuOpen(false)
    onLogout?.()
  }

  const isLoggedIn = !!username
  const isAdmin = userRole === 'admin'

  return (
    <header className="header">
      <div className="header-container">
        <div 
          className="header-brand" 
          onClick={handleLogoClick} 
          style={{ cursor: 'pointer' }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleLogoClick()}
        >
          <div className="brand-icon">🔐</div>
          <div className="brand-text">
            <h1>AccessGuard</h1>
            <p>Enterprise API Security</p>
          </div>
        </div>

        {/* Mobile Hamburger Menu Button */}
        <button
          className={`hamburger-menu ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          aria-expanded={mobileMenuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Desktop Navigation */}
        <nav className="header-nav">
          {isHomePage && !isLoggedIn && (
            <>
              <button className="nav-link" onClick={() => handleNavClick('problems')}>Features</button>
              <button className="nav-link" onClick={() => handleNavClick('how-it-works')}>How It Works</button>
              <button className="nav-link" onClick={() => handleNavClick('pricing')}>Pricing</button>
              <button className="nav-link" onClick={() => handleNavClick('testimonials')}>Testimonials</button>
            </>
          )}

          {isLoggedIn && (
            <>
              {isHomePage && (
                <button className="nav-link" onClick={() => handleNavClick('home')}>Home</button>
              )}
              <button className="nav-link" onClick={handleDashboardClick}>
                {isAdmin ? '⚙️ Admin' : '📊 Dashboard'}
              </button>
              {!isAdmin && (
                <button className="nav-link" onClick={() => handleNavClick('profile')}>Profile</button>
              )}
            </>
          )}

          {/* Authentication Section */}
          <div className="header-auth">
            {isLoggedIn ? (
              <div className="header-user-info">
                <div className="user-profile">
                  <div className="user-avatar" style={{ background: isAdmin ? '#9b5cff' : '#7afcff' }}>
                    {username?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div className="user-details">
                    <span className="user-name">{username || 'User'}</span>
                    <span className="user-role">{isAdmin ? '👑 Admin' : '👤 User'}</span>
                  </div>
                </div>
                <button className="header-logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <div className="header-auth-buttons">
                <button className="btn-login" onClick={handleLoginClick}>
                  Sign In
                </button>
                <button className="btn-signup" onClick={handleRegisterClick}>
                  Get Started
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav className="mobile-menu" role="navigation" aria-label="Mobile navigation">
          {isHomePage && !isLoggedIn && (
            <>
              <button className="mobile-nav-link" onClick={() => handleNavClick('problems')}>Features</button>
              <button className="mobile-nav-link" onClick={() => handleNavClick('how-it-works')}>How It Works</button>
              <button className="mobile-nav-link" onClick={() => handleNavClick('pricing')}>Pricing</button>
              <button className="mobile-nav-link" onClick={() => handleNavClick('testimonials')}>Testimonials</button>
            </>
          )}

          {isLoggedIn && (
            <>
              <button className="mobile-nav-link" onClick={handleDashboardClick}>
                {isAdmin ? '⚙️ Admin Dashboard' : '📊 My Dashboard'}
              </button>
              {!isAdmin && (
                <button className="mobile-nav-link" onClick={() => handleNavClick('profile')}>Profile</button>
              )}
              <button className="mobile-nav-link logout" onClick={handleLogout}>Logout</button>
            </>
          )}

          {!isLoggedIn && (
            <>
              <button className="mobile-nav-link" onClick={handleLoginClick}>Sign In</button>
              <button className="mobile-nav-link signup" onClick={handleRegisterClick}>Get Started</button>
            </>
          )}
        </nav>
      )}
    </header>
  )
}
