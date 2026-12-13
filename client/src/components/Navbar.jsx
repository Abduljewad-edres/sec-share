import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import api from '../services/api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unseen, setUnseen] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      api.get('/share/unseen-count')
        .then((r) => setUnseen(r.data.count))
        .catch(() => {});
    }
  }, [user, location.pathname]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">{user?.role === 'admin' ? '🛡️' : '🔒'}</span>
          <span className="brand-name">{user?.role === 'admin' ? 'Admin Panel' : 'SecureShare'}</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? '✕' : '☰'}
          {!menuOpen && unseen > 0 && user && user.role !== 'admin' && (
            <span className="toggle-badge-dot" />
          )}
        </button>

        <div className={`navbar-links${menuOpen ? ' open' : ''}`}>
          {user ? (
            user.role === 'admin' ? (
              <>
                <Link
                  to="/admin/dashboard"
                  onClick={closeMenu}
                  className={`btn btn-ghost btn-sm${isActive('/admin/dashboard') ? ' nav-active' : ''}`}
                >
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className={`btn btn-ghost btn-sm${isActive('/dashboard') ? ' nav-active' : ''}`}
                >
                  My Files
                </Link>
                <Link
                  to="/inbox"
                  onClick={closeMenu}
                  className={`btn btn-ghost btn-sm${isActive('/inbox') ? ' nav-active' : ''}`}
                  style={{ position: 'relative' }}
                >
                  📬 Inbox
                  {unseen > 0 && <span className="badge-dot">{unseen}</span>}
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  Sign out
                </button>
              </>
            )
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className={`btn btn-ghost btn-sm${isActive('/login') ? ' nav-active' : ''}`}
              >
                Sign in
              </Link>
              <Link to="/register" onClick={closeMenu} className="btn btn-primary btn-sm nav-cta">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
