import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../services/api';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // Refresh every 30s
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await notificationAPI.getUnreadCount();
      setUnreadCount(response.data.unread_count);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin':
        return '/admin/dashboard';
      case 'citizen':
        return '/citizen/dashboard';
      case 'worker':
        return '/worker/dashboard';
      default:
        return '/';
    }
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <span className="brand-icon">🏛️</span>
            <span className="brand-text">Complaint System</span>
          </Link>

          <div className="navbar-links">
            {!user ? (
              <>
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/track" className="nav-link">Track Complaint</Link>
                <Link to="/login" className="nav-link">Login</Link>
                <Link to="/register" className="btn btn-primary">Register</Link>
              </>
            ) : (
              <>
                <Link to={getDashboardLink()} className="nav-link">Dashboard</Link>
                
                {user.role === 'citizen' && (
                  <>
                    <Link to="/citizen/report" className="nav-link">Report Issue</Link>
                    <Link to="/citizen/my-complaints" className="nav-link">My Complaints</Link>
                  </>
                )}
                
                {user.role === 'admin' && (
                  <>
                    <Link to="/admin/complaints" className="nav-link">All Complaints</Link>
                    <Link to="/admin/users" className="nav-link">Users</Link>
                    <Link to="/admin/analytics" className="nav-link">Analytics</Link>
                  </>
                )}
                
                {user.role === 'worker' && (
                  <>
                    <Link to="/worker/assigned" className="nav-link">Assigned Work</Link>
                  </>
                )}

                <Link to="/notifications" className="notification-link">
                  <span className="notification-icon">🔔</span>
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                  )}
                </Link>

                <div className="user-menu">
                  <button 
                    className="user-button"
                    onClick={() => setShowMenu(!showMenu)}
                  >
                    <span className="user-avatar">
                      {user.full_name?.charAt(0) || user.username.charAt(0)}
                    </span>
                    <span className="user-name">{user.full_name || user.username}</span>
                  </button>

                  {showMenu && (
                    <div className="user-dropdown">
                      <div className="dropdown-item">
                        <strong>{user.username}</strong>
                        <span className="user-role">{user.role}</span>
                      </div>
                      <hr />
                      <button onClick={handleLogout} className="dropdown-item logout-btn">
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button className="mobile-menu-btn" onClick={() => setShowMenu(!showMenu)}>
            ☰
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
