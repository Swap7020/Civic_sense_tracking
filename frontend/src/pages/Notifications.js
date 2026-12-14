import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await notificationAPI.getAll();
      setNotifications(response.data);
    } catch (error) {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await notificationAPI.markAsRead(id);
      fetchNotifications();
    } catch (error) {
      toast.error('Failed to mark as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  if (loading) {
    return <div className="container" style={{padding: '100px'}}><div className="spinner"></div></div>;
  }

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>Notifications</h1>
          {notifications.some(n => !n.is_read) && (
            <button onClick={markAllAsRead} className="btn btn-secondary">
              Mark All as Read
            </button>
          )}
        </div>

        <div style={{marginTop: '32px'}}>
          {notifications.length === 0 ? (
            <div className="card" style={{textAlign: 'center', padding: '60px'}}>
              <span style={{fontSize: '64px'}}>🔔</span>
              <h3>No notifications</h3>
              <p style={{color: '#6b7280'}}>You're all caught up!</p>
            </div>
          ) : (
            <div style={{display: 'grid', gap: '12px'}}>
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="card"
                  style={{
                    background: notification.is_read ? 'white' : '#f0f9ff',
                    cursor: 'pointer'
                  }}
                  onClick={() => !notification.is_read && markAsRead(notification.id)}
                >
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'start'}}>
                    <div style={{flex: 1}}>
                      <h3 style={{fontSize: '16px', marginBottom: '8px'}}>{notification.title}</h3>
                      <p style={{color: '#4b5563', marginBottom: '8px'}}>{notification.message}</p>
                      <span style={{fontSize: '13px', color: '#6b7280'}}>
                        {format(new Date(notification.created_at), 'MMM dd, yyyy HH:mm')}
                      </span>
                    </div>
                    {!notification.is_read && (
                      <span style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        background: '#3b82f6',
                        marginLeft: '12px'
                      }}></span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
