import React, { useState } from 'react';

const TrackComplaint = () => {
  const [complaintId, setComplaintId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert('Track complaint feature - Coming soon!');
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        <div style={{maxWidth: '600px', margin: '80px auto'}}>
          <div className="card">
            <div style={{textAlign: 'center', marginBottom: '32px'}}>
              <span style={{fontSize: '64px', display: 'block', marginBottom: '16px'}}>🔍</span>
              <h1>Track Your Complaint</h1>
              <p style={{color: '#6b7280'}}>Enter your complaint ID to track its status</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Complaint ID</label>
                <input
                  type="text"
                  className="form-input"
                  value={complaintId}
                  onChange={(e) => setComplaintId(e.target.value)}
                  placeholder="Enter complaint ID (e.g., 123)"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block">
                Track Status
              </button>
            </form>

            <div style={{marginTop: '32px', padding: '20px', background: '#f3f4f6', borderRadius: '8px'}}>
              <h3 style={{fontSize: '16px', marginBottom: '12px'}}>How to find your Complaint ID?</h3>
              <ul style={{margin: 0, paddingLeft: '20px', color: '#4b5563'}}>
                <li>Check your email for the confirmation</li>
                <li>Login to view "My Complaints"</li>
                <li>Contact support for assistance</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackComplaint;
