export default function Footer() {
  const currentYear = new Date().getFullYear()

  const handleLinkClick = (url: string, external: boolean = true) => {
    if (external) {
      window.open(url, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = url
    }
  }

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Column 1: About */}
          <div className="footer-section">
            <div className="footer-brand">
              <h4>🔐 AccessGuard</h4>
              <p>Enterprise-grade zero-trust security for APIs. Protect what matters most.</p>
            </div>
            <div className="footer-socials-inline">
              <a href="#twitter" title="Twitter" role="link" aria-label="Twitter">𝕏</a>
              <a href="#linkedin" title="LinkedIn" role="link" aria-label="LinkedIn">in</a>
              <a href="#github" title="GitHub" role="link" aria-label="GitHub">gh</a>
              <a href="#discord" title="Discord" role="link" aria-label="Discord">dc</a>
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="footer-section">
            <h4>Product</h4>
            <ul>
              <li><button onClick={() => handleLinkClick('#features', false)}>Features</button></li>
              <li><button onClick={() => handleLinkClick('#pricing', false)}>Pricing</button></li>
              <li><button onClick={() => handleLinkClick('http://localhost:8080/docs')}>API Docs</button></li>
              <li><button onClick={() => handleLinkClick('http://localhost:8080/redoc')}>ReDoc</button></li>
              <li><button onClick={() => handleLinkClick('#how-it-works', false)}>How It Works</button></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="footer-section">
            <h4>Company</h4>
            <ul>
              <li><button onClick={() => handleLinkClick('/', false)}>Home</button></li>
              <li><button onClick={() => handleLinkClick('#about', false)}>About Us</button></li>
              <li><button onClick={() => handleLinkClick('#blog', false)}>Blog</button></li>
              <li><button onClick={() => handleLinkClick('#contact', false)}>Contact</button></li>
              <li><button onClick={() => handleLinkClick('#careers', false)}>Careers</button></li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div className="footer-section">
            <h4>Legal</h4>
            <ul>
              <li><button onClick={() => handleLinkClick('#privacy', false)}>Privacy Policy</button></li>
              <li><button onClick={() => handleLinkClick('#terms', false)}>Terms of Service</button></li>
              <li><button onClick={() => handleLinkClick('#security', false)}>Security</button></li>
              <li><button onClick={() => handleLinkClick('#compliance', false)}>Compliance</button></li>
              <li><button onClick={() => handleLinkClick('#cookies', false)}>Cookie Policy</button></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-copyright">
            <p>&copy; {currentYear} AccessGuard. All rights reserved. | Made with ❤️ for Security Teams</p>
          </div>
          <div className="footer-badges">
            <span className="badge">🔒 SOC 2 Type II</span>
            <span className="badge">🌐 ISO 27001</span>
            <span className="badge">📋 GDPR Compliant</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
