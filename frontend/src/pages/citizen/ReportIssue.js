import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { complaintAPI } from '../../services/api';
import { toast } from 'react-toastify';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './ReportIssue.css';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : <Marker position={position} />;
}

const ReportIssue = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
  });
  const [position, setPosition] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState([51.505, -0.09]); // Default center

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation([latitude, longitude]);
          setPosition({ lat: latitude, lng: longitude });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.info('Using default location. Click on map to set location.');
        }
      );
    }
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    setPhotos(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!position) {
      toast.error('Please select a location on the map');
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('latitude', position.lat);
      submitData.append('longitude', position.lng);
      submitData.append('address', formData.address);

      photos.forEach((photo) => {
        submitData.append('photos', photo);
      });

      const response = await complaintAPI.create(submitData);
      toast.success('Complaint submitted successfully!');
      navigate('/citizen/my-complaints');
    } catch (error) {
      toast.error('Failed to submit complaint');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-issue-page">
      <div className="container">
        <div className="page-header">
          <h1>Report an Issue</h1>
          <p>Help us improve your community by reporting civic issues</p>
        </div>

        <div className="report-form-container">
          <form onSubmit={handleSubmit} className="report-form">
            <div className="form-section">
              <h2>Issue Details</h2>

              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="Brief title for the issue"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  name="description"
                  className="form-textarea"
                  value={formData.description}
                  onChange={handleChange}
                  required
                  placeholder="Provide detailed description of the issue"
                  rows="5"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  name="address"
                  className="form-input"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street address or landmark"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Upload Photos</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoChange}
                  className="form-input"
                />
                <small className="form-hint">
                  Upload up to 5 photos (optional)
                </small>
                {photos.length > 0 && (
                  <div className="photo-preview">
                    {photos.map((photo, index) => (
                      <div key={index} className="preview-item">
                        <img
                          src={URL.createObjectURL(photo)}
                          alt={`Preview ${index + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="form-section">
              <h2>Location *</h2>
              <p className="location-hint">
                📍 Click on the map to mark the exact location of the issue
              </p>

              <div className="map-container">
                <MapContainer
                  center={currentLocation}
                  zoom={13}
                  style={{ height: '400px', width: '100%', borderRadius: '12px' }}
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <LocationMarker position={position} setPosition={setPosition} />
                </MapContainer>
              </div>

              {position && (
                <div className="coordinates-display">
                  <strong>Selected Location:</strong>
                  <br />
                  Latitude: {position.lat.toFixed(6)}, Longitude:{' '}
                  {position.lng.toFixed(6)}
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="button"
                onClick={() => navigate('/citizen/dashboard')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </div>
          </form>

          <div className="report-guidelines">
            <h3>Guidelines for Reporting</h3>
            <ul>
              <li>Provide a clear and concise title</li>
              <li>Include detailed description of the issue</li>
              <li>Upload clear photos if possible</li>
              <li>Mark the exact location on the map</li>
              <li>Be respectful and accurate in your report</li>
            </ul>

            <div className="ai-notice">
              <span className="ai-icon">🤖</span>
              <div>
                <strong>AI-Powered Classification</strong>
                <p>
                  Our system will automatically categorize your complaint to route it
                  to the appropriate department.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportIssue;
