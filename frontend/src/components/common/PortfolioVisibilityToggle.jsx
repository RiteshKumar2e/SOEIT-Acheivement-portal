import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

/**
 * Lets a student opt in (or out) of a public portfolio.
 * Portfolios are private by default; faculty and admins can always see them.
 */
const PortfolioVisibilityToggle = () => {
    const { user, updateUser } = useAuth();
    const [saving, setSaving] = useState(false);
    const isPublic = !!user?.profilePublic;
    const portfolioUrl = `/portfolio/${user?.id || user?._id}`;

    const toggle = async () => {
        setSaving(true);
        try {
            const fd = new FormData();
            fd.append('profilePublic', String(!isPublic));
            const { data } = await authAPI.updateProfile(fd);
            updateUser(data.user);
            toast.success(!isPublic ? 'Your portfolio is now public.' : 'Your portfolio is now private.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Could not update portfolio visibility.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div
            className="card"
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}
        >
            <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: 'var(--brand-50)', color: 'var(--brand-600)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                {isPublic ? <Globe size={20} aria-hidden="true" /> : <Lock size={20} aria-hidden="true" />}
            </div>
            <div style={{ flex: '1 1 260px' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    Public portfolio: {isPublic ? 'On' : 'Off'}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {isPublic
                        ? 'Anyone with the link can see your verified achievements. Your email and phone stay hidden.'
                        : 'Only you, faculty and administrators can see your portfolio.'}
                    {isPublic && <> <Link to={portfolioUrl} style={{ color: 'var(--brand-600)', fontWeight: 600 }}>View public page</Link></>}
                </div>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={isPublic}
                onClick={toggle}
                disabled={saving}
                className={`btn ${isPublic ? 'btn-outline' : 'btn-primary'}`}
            >
                {saving ? 'Saving…' : isPublic ? 'Make private' : 'Make public'}
            </button>
        </div>
    );
};

export default PortfolioVisibilityToggle;
