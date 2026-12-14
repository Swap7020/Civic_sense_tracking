import React from 'react';
import { useParams } from 'react-router-dom';

const ComplaintDetail = () => {
  const { id } = useParams();

  return (
    <div className="dashboard-page">
      <div className="container">
        <h1>Complaint Details #{id}</h1>
        <div className="card" style={{marginTop: '32px', padding: '60px', textAlign: 'center'}}>
          <span style={{fontSize: '64px'}}>🔧</span>
          <h3>Complaint Detail Page</h3>
          <p style={{color: '#6b7280'}}>View and manage complaint details</p>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
