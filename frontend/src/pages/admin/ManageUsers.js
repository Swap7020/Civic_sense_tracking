import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    try {
      const params = filter !== 'all' ? { role: filter } : {};
      const response = await adminAPI.getUsers(params);
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await adminAPI.toggleUserStatus(id, !currentStatus);
      toast.success('User status updated');
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return <div className="container" style={{padding: '100px'}}><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>Manage Users</h1>
          <select className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)} style={{width: 'auto'}}>
            <option value="all">All Roles</option>
            <option value="citizen">Citizens</option>
            <option value="worker">Workers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div style={{marginTop: '32px'}}>
          <table style={{width: '100%', background: 'white', borderRadius: '12px', overflow: 'hidden'}}>
            <thead style={{background: '#f3f4f6'}}>
              <tr>
                <th style={{padding: '16px', textAlign: 'left'}}>Name</th>
                <th style={{padding: '16px', textAlign: 'left'}}>Email</th>
                <th style={{padding: '16px', textAlign: 'left'}}>Role</th>
                <th style={{padding: '16px', textAlign: 'left'}}>Status</th>
                <th style={{padding: '16px', textAlign: 'left'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} style={{borderBottom: '1px solid #e5e7eb'}}>
                  <td style={{padding: '16px'}}>{user.full_name || user.username}</td>
                  <td style={{padding: '16px'}}>{user.email}</td>
                  <td style={{padding: '16px'}}>
                    <span className={`badge badge-${user.role}`}>{user.role}</span>
                  </td>
                  <td style={{padding: '16px'}}>
                    <span className={user.is_active ? 'badge badge-resolved' : 'badge badge-rejected'}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{padding: '16px'}}>
                    <button
                      onClick={() => toggleStatus(user.id, user.is_active)}
                      className={`btn btn-sm ${user.is_active ? 'btn-secondary' : 'btn-success'}`}
                    >
                      {user.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageUsers;
