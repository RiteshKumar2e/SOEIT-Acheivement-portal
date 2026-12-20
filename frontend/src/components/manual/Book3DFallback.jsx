import { GraduationCap, ShieldCheck } from 'lucide-react';

/**
 * Lightweight CSS 3D hardcover book fallback used when WebGL is unavailable,
 * loses context, or on reduced-motion / constrained devices.
 */
const Book3DFallback = ({ variant = 'student', title, subtitle }) => {
    const isStudent = variant === 'student';
    const Icon = isStudent ? GraduationCap : ShieldCheck;

    return (
        <div className={`book3d-fallback ${isStudent ? 'is-student' : 'is-faculty'}`} aria-hidden="true">
            <div className="book3d-fallback-object">
                <div className="book3d-fallback-spine" />
                <div className="book3d-fallback-pages" />
                <div className="book3d-fallback-cover">
                    <div className="book3d-fallback-border">
                        <Icon size={44} strokeWidth={1.75} className="book3d-fallback-icon" />
                        <div className="book3d-fallback-title">
                            {title.split(' ').map((word) => (
                                <span key={word}>{word}</span>
                            ))}
                        </div>
                        <div className="book3d-fallback-rule" />
                        <div className="book3d-fallback-subtitle">{subtitle}</div>
                    </div>
                </div>
            </div>
            <div className="book3d-fallback-shadow" />
        </div>
    );
};

export default Book3DFallback;
