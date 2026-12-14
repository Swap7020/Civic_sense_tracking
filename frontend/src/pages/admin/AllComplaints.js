import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const AllComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await adminAPI.getAllComplaints();
      setComplaints(response.data);
    } catch (error) {
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, approve) => {
    try {
      await adminAPI.verifyComplaint(id, approve);
      toast.success(approve ? 'Complaint verified' : 'Complaint rejected');
      fetchComplaints();
    } catch (error) {
      toast.error('Action failed');
    }
  };

  if (loading) {
    return <div className="container" style={{padding: '100px'}}><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <h1>All Complaints</h1>
        <div style={{marginTop: '32px', display: 'grid', gap: '16px'}}>
          {complaints.map((complaint) => (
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
              {complaint.status === 'pending' && (
                <div style={{display: 'flex', gap: '12px'}}>
                  <button onClick={() => handleVerify(complaint.id, true)} className="btn btn-success btn-sm">
                    Verify
                  </button>
                  <button onClick={() => handleVerify(complaint.id, false)} className="btn btn-danger btn-sm">
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AllComplaints;
