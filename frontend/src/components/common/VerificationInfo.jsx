import { ShieldCheck, FileText, ExternalLink } from 'lucide-react';
import { STATIC_BASE_URL } from '../../services/api';

const toUrl = (path) => (!path ? '' : path.startsWith('http') ? path : `${STATIC_BASE_URL}${path}`);

const formatDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/**
 * Shows who verified an achievement, when, and links to its proof documents.
 * Renders nothing for achievements that are not approved and have no proof.
 */
const VerificationInfo = ({ achievement, compact = false }) => {
    if (!achievement) return null;
    const { status, verifier, verifiedAt, certificateUrl, proofFiles = [] } = achievement;

    const proofs = [
        ...(certificateUrl ? [{ label: 'Certificate', url: toUrl(certificateUrl) }] : []),
        ...proofFiles
            .filter((f) => f?.url)
            .map((f, i) => ({ label: f.name || f.originalName || `Proof ${i + 1}`, url: toUrl(f.url) })),
    ];

    const verified = status === 'approved';
    const date = formatDate(verifiedAt);
    if (!verified && proofs.length === 0) return null;

    return (
        <div
            style={{
                marginTop: compact ? '0.75rem' : '1rem',
                padding: compact ? '0.625rem 0.75rem' : '0.875rem 1rem',
                border: '1px solid var(--border-primary)',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-secondary)',
                fontSize: '0.8125rem',
                color: 'var(--text-secondary)',
            }}
        >
            {verified && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <ShieldCheck size={16} style={{ color: 'var(--success-600)', flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
                    <span>
                        Verified
                        {verifier?.name && <> by <strong style={{ color: 'var(--text-primary)' }}>{verifier.name}</strong>{verifier.role ? ` (${verifier.role})` : ''}</>}
                        {date && <> on <time dateTime={new Date(verifiedAt).toISOString()}>{date}</time></>}
                    </span>
                </div>
            )}

            {proofs.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem', marginTop: verified ? '0.5rem' : 0 }}>
                    {proofs.map((p, i) => (
                        <a
                            key={`${p.url}-${i}`}
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--brand-600)', fontWeight: 600 }}
                        >
                            <FileText size={14} aria-hidden="true" />
                            <span style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.label}</span>
                            <ExternalLink size={12} aria-hidden="true" />
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
};

export default VerificationInfo;
