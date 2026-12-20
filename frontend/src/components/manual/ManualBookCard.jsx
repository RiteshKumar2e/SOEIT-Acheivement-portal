import { Suspense, lazy, useCallback, useMemo, useRef, useState } from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';
import Book3DFallback from './Book3DFallback';

const Book3DCanvas = lazy(() => import('./Book3DCanvas'));

const detectWebGL = () => {
    if (typeof window === 'undefined') return false;
    try {
        const canvas = document.createElement('canvas');
        return !!(
            window.WebGLRenderingContext &&
            (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
        );
    } catch {
        return false;
    }
};

/**
 * Accessible, responsive hardcover manual selector card.
 * Lazy-loads Three.js WebGL scene and seamlessly falls back to CSS 3D
 * if WebGL is unsupported or loses context.
 */
const ManualBookCard = ({ variant = 'student', title, subtitle, description, pageCount, onOpen }) => {
    const bookRef = useRef(null);
    const [webglOk, setWebglOk] = useState(() => detectWebGL());
    const [opening, setOpening] = useState(false);

    const use3D = useMemo(() => webglOk, [webglOk]);

    const handleContextLost = useCallback(() => {
        setWebglOk(false);
    }, []);

    const handleClick = async () => {
        if (opening) return;
        setOpening(true);
        try {
            if (use3D && bookRef.current?.playOpen) {
                await bookRef.current.playOpen();
            }
        } finally {
            onOpen?.();
            setTimeout(() => {
                bookRef.current?.resetPose?.();
                setOpening(false);
            }, 350);
        }
    };

    const isStudent = variant === 'student';

    return (
        <button
            type="button"
            className={`manual-3d-card ${isStudent ? 'is-student' : 'is-faculty'} ${opening ? 'is-opening' : ''}`}
            onClick={handleClick}
            aria-label={`Open ${title} — ${subtitle} (${pageCount} pages)`}
        >
            <div className="manual-3d-stage">
                {use3D ? (
                    <Suspense fallback={<Book3DFallback variant={variant} title={title} subtitle={subtitle} />}>
                        <Book3DCanvas ref={bookRef} variant={variant} onContextLost={handleContextLost} />
                    </Suspense>
                ) : (
                    <Book3DFallback variant={variant} title={title} subtitle={subtitle} />
                )}
            </div>

            <div className="manual-3d-meta">
                <div className="manual-3d-badge">
                    <BookOpen size={14} aria-hidden="true" />
                    <span>{pageCount} Pages · Interactive Guide</span>
                </div>
                <h2 className="manual-3d-title">{title}</h2>
                <p className="manual-3d-desc">{description}</p>
                <span className="manual-3d-cta">
                    {opening ? 'Opening manual…' : 'Open Manual'}
                    <ArrowRight size={16} aria-hidden="true" />
                </span>
            </div>
        </button>
    );
};

export default ManualBookCard;
