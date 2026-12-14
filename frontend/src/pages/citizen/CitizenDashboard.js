import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import './CitizenDashboard.css';

const CitizenDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    in_progress: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await complaintAPI.getAll();
      const data = response.data;
      setComplaints(data.slice(0, 5)); // Show only recent 5

      // Calculate stats
      const stats = {
        total: data.length,
        pending: data.filter((c) => c.status === 'pending' || c.status === 'verified').length,
        in_progress: data.filter((c) => c.status === 'assigned' || c.status === 'in_progress').length,
        resolved: data.filter((c) => c.status === 'resolved').length,
      };
      setStats(stats);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      pending: 'badge-pending',
      verified: 'badge-verified',
      assigned: 'badge-assigned',
      in_progress: 'badge-in-progress',
      resolved: 'badge-resolved',
      rejected: 'badge-rejected',
    };
    return `badge ${classes[status] || ''}`;
  };

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="container">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Citizen Dashboard</h1>
            <p>Welcome back! Here's an overview of your complaints</p>
          </div>
          <Link to="/citizen/report" className="btn btn-primary">
            + Report New Issue
          </Link>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>
              📊
            </div>
            <div className="stat-info">
              <h3>{stats.total}</h3>
              <p>Total Complaints</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              ⏳
            </div>
            <div className="stat-info">
              <h3>{stats.pending}</h3>
              <p>Pending Review</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fce7f3' }}>
              🔄
            </div>
            <div className="stat-info">
              <h3>{stats.in_progress}</h3>
              <p>In Progress</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#d1fae5' }}>
              ✅
            </div>
            <div className="stat-info">
              <h3>{stats.resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="complaints-section">
            <div className="section-header">
              <h2>Recent Complaints</h2>
              <Link to="/citizen/my-complaints" className="view-all-link">
                View All →
              </Link>
            </div>

            {complaints.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">📋</span>
                <h3>No complaints yet</h3>
                <p>Start by reporting your first issue</p>
                <Link to="/citizen/report" className="btn btn-primary">
                  Report Issue
                </Link>
              </div>
            ) : (
              <div className="complaints-list">
                {complaints.map((complaint) => (
                  <div key={complaint.id} className="complaint-card">
                    <div className="complaint-header">
                      <h3>{complaint.title}</h3>
                      <span className={getStatusBadgeClass(complaint.status)}>
                        {complaint.status}
                      </span>
                    </div>
                    <p className="complaint-description">{complaint.description}</p>
                    <div className="complaint-footer">
                      <span className="complaint-category">
                        🏷️ {complaint.category || 'Uncategorized'}
                      </span>
                      <span className="complaint-date">
                        {format(new Date(complaint.created_at), 'MMM dd, yyyy')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="quick-actions">
            <h2>Quick Actions</h2>
            <div className="action-cards">
              <Link to="/citizen/report" className="action-card">
                <span className="action-icon">📝</span>
                <h3>Report Issue</h3>
                <p>File a new complaint</p>
              </Link>

              <Link to="/citizen/my-complaints" className="action-card">
                <span className="action-icon">📋</span>
                <h3>My Complaints</h3>
                <p>View all submissions</p>
              </Link>

              <Link to="/track" className="action-card">
                <span className="action-icon">🔍</span>
                <h3>Track Status</h3>
                <p>Check complaint status</p>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
