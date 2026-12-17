import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Menu, X, ArrowRight } from 'lucide-react';
import '../../styles/layout/PublicNavbar.css';

const PublicNavbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        // Capture phase also catches scrolling on body or an inner scroll container.
        const handler = () => {
            const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop;
            setScrolled(y > 20);
        };
        document.addEventListener('scroll', handler, { passive: true, capture: true });
        return () => document.removeEventListener('scroll', handler, { capture: true });
    }, []);

    useEffect(() => {
        if (menuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [menuOpen]);

    const navLinks = [
        { path: '/', label: 'Home' },
        { path: '/about', label: 'About' },
        { path: '/features', label: 'Features' },
        { path: '/how-it-works', label: 'How It Works' },
        { path: '/contact', label: 'Contact' },
    ];

    return (
        <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
            <div className="container">
                <div className="navbar-inner">
                    {/* Brand Logo */}
                    <Link to="/" className="nav-logo" aria-label="SOEIT Portal home">
                        <div className="nav-logo-icon">
                            <GraduationCap size={24} color="#fff" />
                        </div>
                        <div className="hidden sm:block">
                            <div className="nav-logo-text">SOEIT Portal</div>
                            <div className="nav-logo-subtitle">Academic Excellence</div>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="nav-link-group">
                        {navLinks.map(({ path, label }) => (
                            <Link key={path} to={path} className="nav-item">
                                {label}
                            </Link>
                        ))}
                    </div>

                    {/* Auth Actions */}
                    <div className="nav-cta-group">
                        <Link to="/login" className="btn btn-secondary btn-md rounded-lg px-8 py-3 font-bold text-[15px]">
                            Sign In
                        </Link>
                        <Link to="/register" className="btn btn-primary btn-md rounded-lg px-8 py-3 bg-brand-900 border-none font-bold text-[15px] shadow-lg hover:scale-105 transition-transform">
                            Register
                        </Link>

                        {/* Mobile Toggle */}
                        <button
                            type="button"
                            className="p-2 md:hidden text-gray-600"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-menu"
                        >
                            {menuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu Overlay */}
                {menuOpen && (
                    <div className="mobile-menu-overlay" id="mobile-menu">
                        {navLinks.map(({ path, label }) => (
                            <Link
                                key={path}
                                to={path}
                                className="mobile-nav-item"
                                onClick={() => setMenuOpen(false)}
                            >
                                {label}
                            </Link>
                        ))}
                        <div className="mobile-nav-cta">
                            <Link to="/login" className="btn btn-secondary w-full py-4 text-center justify-center" onClick={() => setMenuOpen(false)}>Sign In</Link>
                            <Link to="/register" className="btn btn-primary w-full py-4 text-center justify-center flex items-center gap-2" onClick={() => setMenuOpen(false)}>Get Started <ArrowRight size={18} /></Link>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default PublicNavbar;

