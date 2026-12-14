import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workerAPI } from '../../services/api';
import { toast } from 'react-toastify';

const WorkerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await workerAPI.getDashboard();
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

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Worker Dashboard</h1>
            <p>Manage your assigned complaints</p>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#dbeafe'}}>📊</div>
            <div className="stat-info">
              <h3>{dashboardData.total_assigned}</h3>
              <p>Total Assigned</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fef3c7'}}>⏳</div>
            <div className="stat-info">
              <h3>{dashboardData.pending_acceptance}</h3>
              <p>Pending Acceptance</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#fce7f3'}}>🔄</div>
            <div className="stat-info">
              <h3>{dashboardData.in_progress}</h3>
              <p>In Progress</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{background: '#d1fae5'}}>✅</div>
            <div className="stat-info">
              <h3>{dashboardData.completed}</h3>
              <p>Completed</p>
            </div>
          </div>
        </div>

        <div className="card" style={{marginTop: '32px'}}>
          <h2 style={{marginBottom: '20px'}}>Recent Assignments</h2>
          {dashboardData.recent_assignments && dashboardData.recent_assignments.length > 0 ? (
            <div style={{display: 'grid', gap: '12px'}}>
              {dashboardData.recent_assignments.map((complaint) => (
                <div key={complaint.id} style={{padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px'}}>
                  <div style={{display: 'flex', justifyContent: 'space-between'}}>
                    <div>
                      <h3 style={{fontSize: '16px'}}>{complaint.title}</h3>
                      <span style={{fontSize: '13px', color: '#6b7280'}}>{complaint.category}</span>
                    </div>
                    <span className={`badge badge-${complaint.status}`}>{complaint.status}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{textAlign: 'center', color: '#6b7280', padding: '40px'}}>No recent assignments</p>
          )}
          <Link to="/worker/assigned" className="btn btn-primary" style={{marginTop: '20px', textDecoration: 'none'}}>
            View All Assigned Work
          </Link>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
