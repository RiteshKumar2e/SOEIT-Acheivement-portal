import { Link } from 'react-router-dom';
import { Home, ArrowLeft, SearchX } from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import Footer from '../../components/common/Footer';

const NotFoundPage = () => {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
            <PublicNavbar />
            <main
                id="main-content"
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    padding: '120px 1.5rem 4rem',
                    gap: '1rem',
                }}
            >
                <div
                    style={{
                        width: 72,
                        height: 72,
                        borderRadius: '20px',
                        background: 'var(--primary-50)',
                        color: 'var(--brand-700)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                    aria-hidden="true"
                >
                    <SearchX size={36} />
                </div>
                <div
                    style={{
                        fontSize: 'clamp(4rem, 12vw, 6.5rem)',
                        fontWeight: 900,
                        lineHeight: 1,
                        fontFamily: "'Space Grotesk', sans-serif",
                        color: 'var(--brand-700)',
                        letterSpacing: '-0.04em',
                    }}
                >
                    404
                </div>
                <h1 style={{ color: 'var(--text-primary)', fontSize: 'clamp(1.5rem, 4vw, 2rem)', margin: 0, fontWeight: 800 }}>
                    Page Not Found
                </h1>
                <p style={{ color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 0.75rem', lineHeight: 1.6, fontSize: '0.95rem' }}>
                    The page you are looking for may have been moved, removed, or does not exist.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Home size={18} aria-hidden="true" /> Go Home
                    </Link>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => window.history.back()}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <ArrowLeft size={18} aria-hidden="true" /> Go Back
                    </button>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default NotFoundPage;
