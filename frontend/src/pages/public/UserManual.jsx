import { useState, useEffect } from 'react';
import {
    BookOpen, UserPlus, Upload, ShieldCheck,
    Share2, CircleCheck as CheckCircle2, CircleAlert as AlertCircle, Info,
    ArrowLeft, ArrowRight, GraduationCap, FileCheck, Layers, Award,
    FileDown, Trophy, UserCheck, History, ClipboardList, X
} from 'lucide-react';
import ManualBookCard from '../../components/manual/ManualBookCard';
import '../../styles/pages/public/UserManual.css';

const StudentBookPages = ({ flipped, onToggle }) => (
    <div className="book-container">
        {/* Page 6: Public Profile / Back Cover */}
        <div className={`book-page ${flipped[5] ? 'flipped' : ''}`} style={{ zIndex: flipped[5] ? 20 : 1 }} onClick={() => onToggle(5)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <Share2 size={22} color="var(--brand-600)" />
                        <h3>Public Profile</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Generated a unique shareable URL for recruiters. Only &ldquo;Verified&rdquo; achievements are visible publicly.</p>
                        <div className="stat-box">
                            <Info size={16} /> Use link in LinkedIn Featured section.
                        </div>
                    </div>
                </div>
                <span className="book-page-number">PAGE 11</span>
            </div>
            <div className="page-back book-cover student">
                <Award size={56} style={{ opacity: 0.35 }} />
                <h2 style={{ color: 'white', marginTop: '1rem', fontSize: '1.25rem' }}>Build Your Legend</h2>
                <p style={{ opacity: 0.75, fontSize: '0.8rem' }}>SOEIT Ecosystem</p>
            </div>
        </div>

        {/* Page 5: Rankings & Export */}
        <div className={`book-page ${flipped[4] ? 'flipped' : ''}`} style={{ zIndex: flipped[4] ? 19 : 2 }} onClick={() => onToggle(4)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <Trophy size={22} color="var(--brand-600)" />
                        <h3>Rankings</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>View your progress across technical skills through the automated skills radar chart and grading system.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 09</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <FileDown size={22} color="var(--brand-600)" />
                        <h3>Export Data</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Export your entire verified history as a professional PDF dossier for campus placement drives.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 10</span>
            </div>
        </div>

        {/* Page 4: Live Status & Trust Score */}
        <div className={`book-page ${flipped[3] ? 'flipped' : ''}`} style={{ zIndex: flipped[3] ? 18 : 3 }} onClick={() => onToggle(3)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <Info size={22} color="var(--brand-600)" />
                        <h3>Live Status</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Monitor your submission. If rejected, faculty will provide feedback. Edit and resubmit for verification.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 07</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <ShieldCheck size={22} color="var(--brand-600)" />
                        <h3>Trust Score</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Maintain a high accuracy rate in your submissions to build a top-tier institutional trust score.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 08</span>
            </div>
        </div>

        {/* Page 3: Submission & Data Quality */}
        <div className={`book-page ${flipped[2] ? 'flipped' : ''}`} style={{ zIndex: flipped[2] ? 17 : 4 }} onClick={() => onToggle(2)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <Upload size={22} color="var(--brand-600)" />
                        <h3>Submission</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Upload certificates in PDF for results. Add descriptive links to live projects or codebases.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 05</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <FileCheck size={22} color="var(--brand-600)" />
                        <h3>Data Quality</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Ensure all dates and titles match your certificates. High-quality data ensures faster faculty approval.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 06</span>
            </div>
        </div>

        {/* Page 2: Join System & Portfolio Kit */}
        <div className={`book-page ${flipped[1] ? 'flipped' : ''}`} style={{ zIndex: flipped[1] ? 16 : 5 }} onClick={() => onToggle(1)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <UserPlus size={22} color="var(--brand-600)" />
                        <h3>Join System</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Register using official university credentials. Verification is automatic for active students.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 03</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <UserCheck size={22} color="var(--brand-600)" />
                        <h3>Portfolio Kit</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Complete your profile details. Add your department, graduation year, and professional interests.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 04</span>
            </div>
        </div>

        {/* Page 1: Cover & Foreword */}
        <div className={`book-page ${flipped[0] ? 'flipped' : ''}`} style={{ zIndex: flipped[0] ? 15 : 6 }} onClick={() => onToggle(0)}>
            <div className="page-front book-cover student">
                <GraduationCap size={46} style={{ marginBottom: '0.75rem', color: 'rgba(255,255,255,0.92)' }} />
                <h1>STUDENT<br />MANUAL</h1>
                <div style={{ height: '3px', width: '32px', background: '#e0b84c', margin: '0.85rem auto', borderRadius: '2px' }} />
                <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', opacity: 0.85 }}>ACADEMIC SYSTEM</p>
            </div>
            <div className="page-back">
                <div className="page-inner-border" style={{ justifyContent: 'center', textAlign: 'center' }}>
                    <BookOpen size={36} color="var(--brand-600)" style={{ margin: '0 auto' }} />
                    <h3 style={{ marginTop: '1rem' }}>Foreword</h3>
                    <p style={{ marginTop: '0.6rem', fontSize: '0.82rem', color: '#475569' }}>
                        This guide contains 12 essential steps for building your verified digital achievement record.
                    </p>
                </div>
                <span className="book-page-number">PAGE 02</span>
            </div>
        </div>
    </div>
);

const FacultyBookPages = ({ flipped, onToggle }) => (
    <div className="book-container">
        {/* Page 6: Platform Sealed / Back Cover */}
        <div className={`book-page ${flipped[5] ? 'flipped' : ''}`} style={{ zIndex: flipped[5] ? 20 : 1 }} onClick={() => onToggle(5)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <CheckCircle2 size={22} color="#064e3b" />
                        <h3>Platform Sealed</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Approved achievement is permanently added to the student&rsquo;s institutional ledger.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 11</span>
            </div>
            <div className="page-back book-cover faculty">
                <ShieldCheck size={56} style={{ opacity: 0.35 }} />
                <h2 style={{ color: 'white', marginTop: '1rem', fontSize: '1.25rem' }}>Trust &amp; Accuracy</h2>
                <p style={{ opacity: 0.75, fontSize: '0.8rem' }}>SOEIT Coordinator Board</p>
            </div>
        </div>

        {/* Page 5: Dept Reports & History */}
        <div className={`book-page ${flipped[4] ? 'flipped' : ''}`} style={{ zIndex: flipped[4] ? 19 : 2 }} onClick={() => onToggle(4)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <ClipboardList size={22} color="#064e3b" />
                        <h3>Dept. Reports</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Generate monthly summaries for your department. Export data for NAAC or NIRF filings.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 09</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <History size={22} color="#064e3b" />
                        <h3>History</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Review the end-to-end audit trail before the system locks the record for institutional reporting.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 10</span>
            </div>
        </div>

        {/* Page 4: Integrity & Immutability */}
        <div className={`book-page ${flipped[3] ? 'flipped' : ''}`} style={{ zIndex: flipped[3] ? 18 : 3 }} onClick={() => onToggle(3)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <AlertCircle size={22} color="#064e3b" />
                        <h3>Integrity</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Verify certificate serial numbers with the issuing body if authenticity is in question.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 07</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <FileCheck size={22} color="#064e3b" />
                        <h3>Immutability</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Verified records cannot be deleted, ensuring a permanent institutional source of truth.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 08</span>
            </div>
        </div>

        {/* Page 3: Smart Queue & Evidence Lab */}
        <div className={`book-page ${flipped[2] ? 'flipped' : ''}`} style={{ zIndex: flipped[2] ? 17 : 4 }} onClick={() => onToggle(2)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <Layers size={22} color="#064e3b" />
                        <h3>Smart Queue</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Filter by branch, year, or category to streamline the verification process flow.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 05</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <BookOpen size={22} color="#064e3b" />
                        <h3>Evidence Lab</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Examine the PDF proof. Cross-check with university participation records if necessary.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 06</span>
            </div>
        </div>

        {/* Page 2: Admin Portal & Actions */}
        <div className={`book-page ${flipped[1] ? 'flipped' : ''}`} style={{ zIndex: flipped[1] ? 16 : 5 }} onClick={() => onToggle(1)}>
            <div className="page-front">
                <div className="page-inner-border">
                    <div className="content-header">
                        <Info size={22} color="#064e3b" />
                        <h3>Admin Portal</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Access the faculty dashboard to view pending requests from your assigned departments.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 03</span>
            </div>
            <div className="page-back">
                <div className="page-inner-border">
                    <div className="content-header">
                        <FileCheck size={22} color="#064e3b" />
                        <h3>Actions</h3>
                        <div className="decorative-line" />
                    </div>
                    <div className="page-content">
                        <p>Use Approve/Reject actions. Always provide clear feedback for any rejected submissions.</p>
                    </div>
                </div>
                <span className="book-page-number">PAGE 04</span>
            </div>
        </div>

        {/* Page 1: Cover & Core Mission */}
        <div className={`book-page ${flipped[0] ? 'flipped' : ''}`} style={{ zIndex: flipped[0] ? 15 : 6 }} onClick={() => onToggle(0)}>
            <div className="page-front book-cover faculty">
                <ShieldCheck size={46} style={{ marginBottom: '0.75rem', color: 'rgba(255,255,255,0.92)' }} />
                <h1>FACULTY<br />MANUAL</h1>
                <div style={{ height: '3px', width: '32px', background: '#d9c27a', margin: '0.85rem auto', borderRadius: '2px' }} />
                <p style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.14em', opacity: 0.85 }}>COORDINATOR PANEL</p>
            </div>
            <div className="page-back">
                <div className="page-inner-border" style={{ justifyContent: 'center', textAlign: 'center' }}>
                    <Info size={36} color="#059669" style={{ margin: '0 auto' }} />
                    <h3 style={{ marginTop: '1rem' }}>Core Mission</h3>
                    <p style={{ marginTop: '0.6rem', fontSize: '0.82rem', color: '#475569' }}>
                        12-step protocol for faculty to ensure validity and quality of university records.
                    </p>
                </div>
                <span className="book-page-number">PAGE 02</span>
            </div>
        </div>
    </div>
);

const UserManual = () => {
    const [activeManual, setActiveManual] = useState(null); // 'student' | 'faculty' | null
    const [studentFlipped, setStudentFlipped] = useState(() => new Array(6).fill(false));
    const [facultyFlipped, setFacultyFlipped] = useState(() => new Array(6).fill(false));

    const togglePages = (setter, current, index) => {
        if (index === current.length - 1 && current[index]) {
            setter(new Array(6).fill(false));
            return;
        }
        const next = [...current];
        if (!next[index]) {
            for (let i = 0; i <= index; i++) next[i] = true;
        } else {
            for (let i = index; i < next.length; i++) next[i] = false;
        }
        setter(next);
    };

    const openManual = (which) => {
        setActiveManual(which);
        // Flip cover open immediately inside the reader so the user lands right on the foreword
        if (which === 'student') {
            setStudentFlipped([true, false, false, false, false, false]);
        } else {
            setFacultyFlipped([true, false, false, false, false, false]);
        }
    };

    const closeManual = () => setActiveManual(null);

    useEffect(() => {
        if (!activeManual) return undefined;
        const onKey = (e) => {
            if (e.key === 'Escape') closeManual();
        };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [activeManual]);

    const currentFlipped = activeManual === 'faculty' ? facultyFlipped : studentFlipped;
    const setCurrentFlipped = activeManual === 'faculty' ? setFacultyFlipped : setStudentFlipped;
    const progress = currentFlipped.filter(Boolean).length;

    return (
        <div className="manual-page">
            <div className="container">
                <header className="manual-hero">
                    <span className="manual-eyebrow">Interactive 3D Guides</span>
                    <h1>
                        Portal <span className="text-gradient">Knowledge Base</span>
                    </h1>
                    <p>
                        Explore our interactive hardcover guides. Select a manual to open the full 12-page walkthrough for the SOEIT Achievement Portal.
                    </p>
                </header>

                <div className="manual-3d-grid">
                    <ManualBookCard
                        variant="student"
                        title="Student Manual"
                        subtitle="ACADEMIC SYSTEM"
                        description="Step-by-step guide covering registration, certificate uploads, activity points, and your shareable public portfolio."
                        pageCount={12}
                        onOpen={() => openManual('student')}
                    />
                    <ManualBookCard
                        variant="faculty"
                        title="Faculty Manual"
                        subtitle="COORDINATOR PANEL"
                        description="Verification workflow, evidence review standards, audit trail guidelines, and department reporting."
                        pageCount={12}
                        onOpen={() => openManual('faculty')}
                    />
                </div>
            </div>

            {activeManual && (
                <div
                    className="manual-modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="manual-modal-title"
                    onClick={closeManual}
                >
                    <div className="manual-modal-panel" onClick={(e) => e.stopPropagation()}>
                        <div className="manual-modal-header">
                            <h2
                                id="manual-modal-title"
                                style={{ color: activeManual === 'faculty' ? '#064e3b' : '#1e3a8a' }}
                            >
                                {activeManual === 'faculty' ? <ShieldCheck size={24} /> : <GraduationCap size={24} />}
                                {activeManual === 'faculty' ? 'Faculty Manual' : 'Student Manual'}
                            </h2>
                            <button
                                type="button"
                                className="manual-modal-close"
                                onClick={closeManual}
                                aria-label="Close manual reader"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {activeManual === 'faculty' ? (
                            <FacultyBookPages
                                flipped={facultyFlipped}
                                onToggle={(i) => togglePages(setFacultyFlipped, facultyFlipped, i)}
                            />
                        ) : (
                            <StudentBookPages
                                flipped={studentFlipped}
                                onToggle={(i) => togglePages(setStudentFlipped, studentFlipped, i)}
                            />
                        )}

                        <div className="book-controls">
                            <button
                                type="button"
                                className="control-btn"
                                onClick={() => togglePages(setCurrentFlipped, currentFlipped, Math.max(0, progress - 1))}
                                disabled={progress === 0}
                                aria-label="Previous page"
                            >
                                <ArrowLeft size={18} />
                            </button>
                            <div className="page-indicator" aria-live="polite">
                                {progress + 1} / {currentFlipped.length + 1}
                            </div>
                            <button
                                type="button"
                                className="control-btn"
                                onClick={() => togglePages(setCurrentFlipped, currentFlipped, progress)}
                                disabled={progress === currentFlipped.length}
                                aria-label="Next page"
                            >
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManual;
