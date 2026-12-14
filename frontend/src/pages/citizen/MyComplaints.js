import React, { useState, useEffect } from 'react';
import { complaintAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const MyComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await complaintAPI.getAll();
      setComplaints(response.data);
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

  const filteredComplaints = filter === 'all' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  if (loading) {
    return <div className="container" style={{padding: '100px'}}><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>My Complaints</h1>
          <div style={{display: 'flex', gap: '10px'}}>
            <select 
              className="form-select" 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={{width: 'auto'}}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
        </div>

        {filteredComplaints.length === 0 ? (
          <div className="card" style={{textAlign: 'center', padding: '60px'}}>
            <span style={{fontSize: '64px'}}>📋</span>
            <h3>No complaints found</h3>
            <p style={{color: '#6b7280'}}>
              {filter === 'all' ? 'You haven\'t submitted any complaints yet' : `No complaints with status: ${filter}`}
            </p>
          </div>
        ) : (
          <div style={{display: 'grid', gap: '20px'}}>
            {filteredComplaints.map((complaint) => (
              <div key={complaint.id} className="card">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px'}}>
                  <div>
                    <h3 style={{marginBottom: '8px'}}>{complaint.title}</h3>
                    <span style={{fontSize: '14px', color: '#6b7280'}}>
                      ID: #{complaint.id} | {format(new Date(complaint.created_at), 'MMM dd, yyyy HH:mm')}
                    </span>
                  </div>
                  <span className={getStatusBadgeClass(complaint.status)}>
                    {complaint.status}
                  </span>
                </div>
                <p style={{color: '#4b5563', marginBottom: '12px'}}>{complaint.description}</p>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <span style={{fontSize: '14px', color: '#6b7280'}}>
                    🏷️ {complaint.category || 'Uncategorized'}
                    {complaint.ai_confidence && ` (${Math.round(complaint.ai_confidence * 100)}% confidence)`}
                  </span>
                  <span style={{fontSize: '14px', color: '#6b7280'}}>
                    📍 {complaint.address || 'Location provided'}
                  </span>
                </div>
                {complaint.resolution_remark && (
                  <div style={{marginTop: '16px', padding: '12px', background: '#d1fae5', borderRadius: '8px'}}>
                    <strong style={{color: '#065f46'}}>Resolution:</strong>
                    <p style={{margin: '4px 0 0 0', color: '#047857'}}>{complaint.resolution_remark}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyComplaints;
