import heroImage from "../assets/hero.png";

// Split-screen layout shared by every auth screen:
// hero imagery on the left, the active form on the right.
function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-hero">
          <img src={heroImage} alt="" />
          <div className="auth-hero-content">
            <p className="auth-brand">Client Portal</p>
            <p className="auth-tagline">
              Secure sign-in with one-time codes and magic links.
            </p>
          </div>
        </div>
        <div className="auth-panel">
          <h1>{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          {children}
          {footer && <div className="auth-footer">{footer}</div>}
        </div>
      </section>
    </main>
  );
}

export default AuthShell;
