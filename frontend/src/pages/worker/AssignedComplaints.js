import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { workerAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AssignedComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await workerAPI.getAssignedComplaints();
      setComplaints(response.data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await workerAPI.acceptComplaint(id);
      toast.success('Complaint accepted');
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to accept complaint');
    }
  };

  if (loading) {
    return <div className="container" style={{padding: '100px'}}><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <h1>Assigned Complaints</h1>
        <div style={{marginTop: '32px', display: 'grid', gap: '16px'}}>
          {complaints.length === 0 ? (
            <div className="card" style={{textAlign: 'center', padding: '60px'}}>
              <span style={{fontSize: '64px'}}>📋</span>
              <h3>No assigned complaints</h3>
              <p style={{color: '#6b7280'}}>You don't have any assigned complaints yet</p>
            </div>
          ) : (
            complaints.map((complaint) => (
              <div key={complaint.id} className="card">
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '12px'}}>
                  <div>
                    <h3>{complaint.title}</h3>
                    <span style={{fontSize: '14px', color: '#6b7280'}}>
                      ID: #{complaint.id} | Category: {complaint.category}
                    </span>
                  </div>
                  <span className={`badge badge-${complaint.status}`}>{complaint.status}</span>
                </div>
                <p style={{color: '#4b5563', marginBottom: '16px'}}>{complaint.description}</p>
                <div style={{display: 'flex', gap: '12px'}}>
                  <Link to={`/worker/complaint/${complaint.id}`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                  {complaint.status === 'assigned' && (
                    <button onClick={() => handleAccept(complaint.id)} className="btn btn-success btn-sm">
                      Accept Work
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignedComplaints;
