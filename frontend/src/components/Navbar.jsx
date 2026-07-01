import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    window.showToast?.('Logged out successfully', 'success');
    navigate('/login');
  };

  return (
    <nav className="navbar" id="navbar">
      <div className="navbar-brand">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">◆</span>
          <span className="logo-text">PrimeTrade</span>
        </Link>
      </div>

      <div className="navbar-menu">
        {isAuthenticated ? (
          <>
            <Link to="/dashboard" className="nav-link" id="nav-dashboard">
              Dashboard
            </Link>
            {isAdmin && (
              <Link to="/admin" className="nav-link nav-admin" id="nav-admin">
                Admin
              </Link>
            )}
            <div className="nav-user">
              <span className="nav-user-badge">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
              <span className="nav-user-name">{user?.name}</span>
              <span className="nav-user-role">{user?.role}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-outline btn-sm" id="btn-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link" id="nav-login">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm" id="nav-register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
