import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import '../../styles/layout/Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const quickLinks = [
        { path: '/', label: 'Home' },
        { path: '/about', label: 'About Us' },
        { path: '/features', label: 'Features' },
        { path: '/how-it-works', label: 'How It Works' },
        { path: '/contact', label: 'Contact' },
    ];

    const platformLinks = [
        { path: '/register', label: 'Student Registration' },
        { path: '/login', label: 'Portal Login' },
        { path: '/admin-login', label: 'Admin Login' },
        { path: '/features', label: 'Achievement Categories' },
        { path: '/public-portfolio', label: 'Public Portfolios' },

    ];

    return (
        <footer className="footer-dark">
            <div className="container-lg">
                <div className="footer-main-grid">
                    {/* Brand Column */}
                    <div className="footer-brand-section">
                        <Link to="/" className="footer-logo">
                            <div className="footer-logo-icon">
                                <GraduationCap size={24} color="#fff" />
                            </div>
                            <div>
                                <h3 className="footer-logo-text">SOEIT Portal</h3>
                                <span className="footer-logo-tagline">Academic Excellence</span>
                            </div>
                        </Link>
                        <p className="footer-description">
                            A centralized platform for students to showcase achievements and for faculty to verify and monitor academic performance at SOEIT.
                        </p>
                        <a href="https://arkajainuniversity.ac.in/" target="_blank" rel="noopener noreferrer" className="footer-nav-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            arkajainuniversity.ac.in <ExternalLink size={14} aria-hidden="true" />
                        </a>
                    </div>

                    {/* Links Columns */}
                    <div className="footer-links-column">
                        <h4 className="footer-title">Navigations</h4>
                        <nav className="footer-nav">
                            {quickLinks.map(({ path, label }) => (
                                <Link key={path} to={path} className="footer-nav-link">{label}</Link>
                            ))}
                        </nav>
                    </div>

                    <div className="footer-links-column">
                        <h4 className="footer-title">Portal</h4>
                        <nav className="footer-nav">
                            {platformLinks.map(({ path, label }) => (
                                <Link key={label} to={path} className="footer-nav-link">{label}</Link>
                            ))}
                        </nav>
                    </div>

                    <div className="footer-links-column">
                        <h4 className="footer-title">Reach Us</h4>
                        <div className="footer-contact-info">
                            <div className="contact-item">
                                <Mail size={16} />
                                <a href="mailto:soeit@arkajainuniversity.ac.in">soeit@arkajainuniversity.ac.in</a>
                            </div>
                            <div className="contact-item">
                                <Phone size={16} />
                                <a href="tel:+917371037371">+91 73710 37371 (AJU helpline)</a>
                            </div>
                            <div className="contact-item">
                                <MapPin size={16} />
                                <span>Gamharia, Jamshedpur, Jharkhand</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="footer-divider"></div>

                <div className="footer-bottom-full">
                    <div className="footer-legal-bar">
                        <Link to="/privacy">Privacy Policy</Link>
                        <Link to="/terms">Terms of Service</Link>
                        <Link to="/cookies">Cookie Policy</Link>
                        <Link to="/accessibility">Accessibility</Link>
                        <Link to="/privacy-preferences">Manage Privacy Preferences</Link>
                    </div>

                    <div className="footer-copyright-main">
                        © {currentYear} School of Engineering & IT, Arka Jain University. All rights reserved.
                    </div>
                </div>
            </div>

        </footer>
    );
};

export default Footer;

