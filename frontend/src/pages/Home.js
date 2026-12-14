import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: '📝',
      title: 'Report Issues',
      description: 'Easily report civic issues with photos and location',
    },
    {
      icon: '🤖',
      title: 'AI Classification',
      description: 'Automatic categorization using AI technology',
    },
    {
      icon: '📍',
      title: 'Location Tracking',
      description: 'Precise location mapping for quick resolution',
    },
    {
      icon: '🔔',
      title: 'Real-time Updates',
      description: 'Get notified about complaint status changes',
    },
    {
      icon: '👥',
      title: 'Multi-role System',
      description: 'Separate portals for citizens, workers, and admins',
    },
    {
      icon: '📊',
      title: 'Analytics Dashboard',
      description: 'Comprehensive reports and insights',
    },
  ];

  const categories = [
    '🛣️ Road Maintenance',
    '💧 Water Supply',
    '⚡ Electricity',
    '🗑️ Waste Management',
    '💡 Street Lighting',
    '🌊 Drainage',
    '🏥 Public Health',
    '🌳 Parks & Recreation',
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">
              AI-Powered Civic Sense Tracking and Reporting
            </h1>
            <p className="hero-subtitle">
              Report civic issues, track progress, and help build a better community
            </p>
            <div className="hero-buttons">
              {!user ? (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    Get Started
                  </Link>
                  <Link to="/track" className="btn btn-outline btn-lg">
                    Track Complaint
                  </Link>
                </>
              ) : (
                <>
                  {user.role === 'citizen' && (
                    <Link to="/citizen/report" className="btn btn-primary btn-lg">
                      Report Issue
                    </Link>
                  )}
                  <Link 
                    to={`/${user.role}/dashboard`} 
                    className="btn btn-outline btn-lg"
                  >
                    Go to Dashboard
                  </Link>
                </>
              )}
            </div>
          </div>
          <div className="hero-image">
            <div className="hero-illustration">
              <span className="illustration-emoji">🏛️</span>
              <span className="illustration-emoji">🏗️</span>
              <span className="illustration-emoji">👷</span>
              <span className="illustration-emoji">👨‍💼</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose Our System?</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2 className="section-title">Issue Categories</h2>
          <p className="section-subtitle">
            Our AI automatically categorizes your complaints
          </p>
          <div className="categories-grid">
            {categories.map((category, index) => (
              <div key={index} className="category-card">
                {category}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works-section">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <h3 className="step-title">Report Issue</h3>
              <p className="step-description">
                Submit your complaint with photos and location
              </p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">2</div>
              <h3 className="step-title">AI Classification</h3>
              <p className="step-description">
                System automatically categorizes your complaint
              </p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">3</div>
              <h3 className="step-title">Admin Review</h3>
              <p className="step-description">
                Admin verifies and assigns to relevant department
              </p>
            </div>
            <div className="step-arrow">→</div>
            <div className="step">
              <div className="step-number">4</div>
              <h3 className="step-title">Resolution</h3>
              <p className="step-description">
                Worker resolves the issue and updates status
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p className="cta-subtitle">
              Join thousands of citizens making their community better
            </p>
            {!user && (
              <Link to="/register" className="btn btn-primary btn-lg">
                Register Now
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>Civic Sense Tracking and Reporting</h4>
              <p>AI-powered civic issue reporting and resolution</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <Link to="/track">Track Complaint</Link>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
            <div className="footer-section">
              <h4>Contact</h4>
              <p>Email: support@complaints.com</p>
              <p>Phone: 1-800-COMPLAINT</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 Civic Sense Tracking and Reporting. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
