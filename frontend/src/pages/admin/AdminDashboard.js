import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard();
      setDashboardData(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !dashboardData) {
    return <div className="container" style={{padding: '100px'}}><div className="spinner"></div></div>;
  }

  const { complaint_stats, category_distribution, recent_complaints } = dashboardData;

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>System Overview and Management</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#dbeafe'}}>📊</div>
            <div className="stat-info">
              <h3>{complaint_stats.total_complaints}</h3>
              <p>Total Complaints</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fef3c7'}}>⏳</div>
            <div className="stat-info">
              <h3>{complaint_stats.pending}</h3>
              <p>Pending Review</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#e0e7ff'}}>👷</div>
            <div className="stat-info">
              <h3>{complaint_stats.assigned + complaint_stats.in_progress}</h3>
              <p>In Progress</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#d1fae5'}}>✅</div>
            <div className="stat-info">
              <h3>{complaint_stats.resolved}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px', marginTop: '32px'}}>
          <div className="card">
            <h2 style={{marginBottom: '20px'}}>Category Distribution</h2>
            <div style={{display: 'grid', gap: '12px'}}>
              {category_distribution.map((cat, idx) => (
                <div key={idx} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span>{cat.category}</span>
                  <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                    <div style={{width: '200px', height: '20px', background: '#e5e7eb', borderRadius: '10px', overflow: 'hidden'}}>
                      <div style={{width: `${cat.percentage}%`, height: '100%', background: '#3b82f6'}}></div>
                    </div>
                    <span style={{minWidth: '60px', textAlign: 'right'}}>{cat.count} ({cat.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 style={{marginBottom: '20px'}}>Quick Actions</h2>
            <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
              <Link to="/admin/complaints" className="btn btn-primary" style={{textDecoration: 'none'}}>
                View All Complaints
              </Link>
              <Link to="/admin/users" className="btn btn-secondary" style={{textDecoration: 'none'}}>
                Manage Users
              </Link>
              <Link to="/admin/analytics" className="btn btn-outline" style={{textDecoration: 'none'}}>
                View Analytics
              </Link>
            </div>
          </div>
        </div>

        <div className="card" style={{marginTop: '32px'}}>
          <h2 style={{marginBottom: '20px'}}>Recent Complaints</h2>
          <div style={{display: 'grid', gap: '12px'}}>
            {recent_complaints.slice(0, 5).map((complaint) => (
              <div key={complaint.id} style={{padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                  <div>
                    <h3 style={{fontSize: '16px', marginBottom: '4px'}}>{complaint.title}</h3>
                    <span style={{fontSize: '13px', color: '#6b7280'}}>{complaint.category}</span>
                  </div>
                  <span className={`badge badge-${complaint.status}`}>{complaint.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
