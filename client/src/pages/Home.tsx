import { Link } from 'react-router-dom';
import { Link2, Zap, Lock, BarChart3 } from 'lucide-react';
import './Home.css';

function Home() {
  return (
    <div className="home">
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo">
            <Link2 className="logo-icon" />
            <span>URLShorter</span>
          </div>
          <div className="nav-links">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/signup" className="nav-link signup-link">Sign Up</Link>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <h1>Shorten Your URLs, Track Your Impact</h1>
          <p>Create short, memorable URLs and get detailed analytics about your link performance.</p>
          <div className="hero-buttons">
            <Link to="/signup" className="btn btn-primary">Get Started</Link>
            <Link to="/login" className="btn btn-secondary">Sign In</Link>
          </div>
        </div>
      </section>

      <section className="features">
        <h2>Why Choose URLShorter?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <Zap className="feature-icon" />
            <h3>Lightning Fast</h3>
            <p>Create and manage short URLs instantly with our ultra-fast platform.</p>
          </div>
          <div className="feature-card">
            <BarChart3 className="feature-icon" />
            <h3>Detailed Analytics</h3>
            <p>Track clicks, geographic data, and referrer information in real-time.</p>
          </div>
          <div className="feature-card">
            <Lock className="feature-icon" />
            <h3>Secure & Reliable</h3>
            <p>Enterprise-grade security with 99.9% uptime guarantee.</p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <p>&copy; 2026 URLShorter. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
