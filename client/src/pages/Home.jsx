import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: '🔐',
    tone: 'indigo',
    title: 'Protected Access Control',
    desc: 'Every vault is guarded with bcrypt-hashed passwords and JWT-authenticated download & preview routes.',
  },
  {
    icon: '📬',
    tone: 'cyan',
    title: 'Direct Inbox & Email Alerts',
    desc: 'Deliver files straight to teammates’ inboxes with custom notes, unread badges, and automatic email alerts.',
  },
  {
    icon: '🔗',
    tone: 'emerald',
    title: '7-Day Expiring Links',
    desc: 'Generate instant public share tokens with automatic 7-day expiration for quick external handoffs.',
  },
  {
    icon: '👁️',
    tone: 'indigo',
    title: 'Instant Inline Preview',
    desc: 'Inspect images, PDFs, audio, video streams, and text documents right inside the browser before downloading.',
  },
  {
    icon: '📓',
    tone: 'cyan',
    title: 'Built-in Notebook',
    desc: 'Draft private notes alongside your files and share them directly as downloadable text files in one click.',
  },
  {
    icon: '👥',
    tone: 'emerald',
    title: 'Trusted People Network',
    desc: 'Connect with colleagues via friend requests so sharing files across devices takes a single click.',
  },
];

const steps = [
  {
    num: '01',
    title: 'Upload or Write',
    desc: 'Drag and drop files up to 50 MB into your personal vault, or jot down notes in your integrated Notebook.',
  },
  {
    num: '02',
    title: 'Share Your Way',
    desc: 'Send directly to registered users with a message, or generate a unique 7-day expiring share link.',
  },
  {
    num: '03',
    title: 'Preview & Track',
    desc: 'Recipients get notified, preview media inline, and track downloaded files seamlessly from any device.',
  },
];

const Home = () => {
  const { user } = useAuth();
  const dashboardPath = user?.role === 'admin' ? '/admin/dashboard' : '/dashboard';

  return (
    <div className="home-page">
      {/* ── Hero Section ── */}
      <section className="home-hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <span className="pulse-dot" />
              Private Cloud Vault  &amp; Secure Sharing
            </span>

            <h1>
              Share files privately.
              <span className="gradient-text"> Control every link.</span>
            </h1>

            <p className="hero-subtitle">
              SecureShare gives you a protected space to upload files, write notes, preview media
              inline, and send transfers straight to teammates&apos; inboxes or via expiring links.
            </p>

            <div className="cta-group">
              {user ? (
                <>
                  <Link to={dashboardPath} className="btn btn-primary hero-btn">
                    Go to Dashboard →
                  </Link>
                  {user.role !== 'admin' && (
                    <Link to="/inbox" className="btn btn-secondary hero-btn">
                      📬 Open Inbox
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary hero-btn">
                    Get started free →
                  </Link>
                  <Link to="/login" className="btn btn-secondary hero-btn">
                    Sign in
                  </Link>
                </>
              )}
            </div>

            <div className="hero-trust">
              <span>✓ JWT Protected Routes</span>
              <span>✓ 50 MB File Uploads</span>
              <span>✓ Mobile &amp; Desktop Ready</span>
            </div>
          </div>

          {/* ── Live Vault Showcase Card ── */}
          <div className="hero-visual" aria-hidden="true">
            <div className="vault-card">
              <div className="vault-card-top">
                <div className="vault-dots">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="vault-status">
                  <span className="status-led" />
                  Vault Synced
                </span>
              </div>

              <div className="vault-card-header">
                <div className="vault-shield">🛡️</div>
                <div>
                  <div className="vault-title">SecureShare Workspace</div>
                  <div className="vault-sub">Authenticated transfer channel</div>
                </div>
              </div>

              <div className="vault-items">
                <div className="vault-item">
                  <div className="vault-item-left">
                    <span className="vault-file-icon">📄</span>
                    <div>
                      <div className="vault-file-name">Project_Architecture.pdf</div>
                      <div className="vault-file-meta">2.4 MB • Shared to Inbox</div>
                    </div>
                  </div>
                  <span className="vault-pill pill-emerald">✓ Delivered</span>
                </div>

                <div className="vault-item">
                  <div className="vault-item-left">
                    <span className="vault-file-icon">🖼️</span>
                    <div>
                      <div className="vault-file-name">Interface_Mockups.png</div>
                      <div className="vault-file-meta">1.8 MB • Public Token</div>
                    </div>
                  </div>
                  <span className="vault-pill pill-cyan">⏳ 7d Link</span>
                </div>

                <div className="vault-item">
                  <div className="vault-item-left">
                    <span className="vault-file-icon">🎵</span>
                    <div>
                      <div className="vault-file-name">Team_Briefing.m4a</div>
                      <div className="vault-file-meta">4.1 MB • Inline Stream</div>
                    </div>
                  </div>
                  <span className="vault-pill pill-indigo">👁 Preview</span>
                </div>
              </div>

              <div className="vault-card-footer">
                <span>🔒 End-to-end token verification</span>
                <span className="vault-email-chip">✉ Email alert sent</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="home-section">
        <div className="section-head">
          <span className="section-eyebrow">Everything in one vault</span>
          <h2>Built for private, effortless file sharing</h2>
          <p>
            Designed so individuals and teams can store, organize, preview, and exchange files
            across any device without friction.
          </p>
        </div>

        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className={`feature-card tone-${f.tone}`}>
              <div className="feature-icon-wrap">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="home-section">
        <div className="section-head">
          <span className="section-eyebrow">Workflow</span>
          <h2>Share in three simple steps</h2>
        </div>

        <div className="steps-grid">
          {steps.map((s) => (
            <div key={s.num} className="step-card">
              <span className="step-num">{s.num}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <section className="home-section">
        <div className="cta-banner">
          <div>
            <h2>Ready to secure your file transfers?</h2>
            <p>Create your account in seconds and start sharing across desktop, tablet, and phone.</p>
          </div>
          <div className="cta-group">
            {user ? (
              <Link to={dashboardPath} className="btn btn-primary hero-btn">
                Open My Vault →
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary hero-btn">
                  Create Free Account
                </Link>
                <Link to="/login" className="btn btn-secondary hero-btn">
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="home-footer">
        <div className="home-footer-inner">
          <div className="footer-brand">
            <span>🔒</span>
            <strong>SecureShare</strong>
            <span className="footer-sep">•</span>
            <span>Private file storage &amp; sharing</span>
          </div>
          <div className="footer-links">
            <Link to="/login">Sign in</Link>
            <Link to="/register">Register</Link>
            <Link to="/admin/login">Admin Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
