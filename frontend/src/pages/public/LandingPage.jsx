import { useState, useEffect } from 'react';
import '../../styles/pages/public/LandingPage.css';
import { Link } from 'react-router-dom';
import PublicNavbar from '../../components/common/PublicNavbar';
import Footer from '../../components/common/Footer';
import { hackathonAPI } from '../../services/api';
import {
    Trophy, Shield, BarChart3, CircleCheck,
    Users, Star, ArrowRight, ArrowLeft, Zap, Globe, Award, BookOpen, Clock, GraduationCap, FileCheck, Briefcase, ChevronDown,
    Github, Linkedin, Code, Library, Terminal, CircleHelp, MessageSquare, Plus, Lock,
    Smartphone, Download, MonitorSmartphone, Bell
} from 'lucide-react';

// Stable link: always serves the APK attached to the newest GitHub release.
const ANDROID_APK_URL = 'https://github.com/RiteshKumar2e/SOEIT-Acheivement-portal/releases/latest/download/SOEIT-Portal.apk';

const quickLinks = [
    { title: 'Hackathons', icon: Trophy, color: '#003366', to: '/hackathons' },
    { title: 'Coding', icon: Terminal, color: '#003366', to: '/projects' },
    { title: 'Internships', icon: Briefcase, color: '#003366', to: '/internships' },
    { title: 'Ask for a Mentor', icon: Users, color: '#003366', to: '/contact', open: true },
    { title: 'Courses', icon: BookOpen, color: '#003366', to: '/courses' },
    { title: 'Practice', icon: Code, color: '#003366', to: '/achievements/upload' },
];



const faqs = [
    {
        question: 'Who can access the SOEIT Achievement Portal?',
        answer: 'Currently, the portal is restricted to active students and faculty members of the School of Engineering & IT. Each user is provided with unique credentials by the department.'
    },
    {
        question: 'How does the verification process work?',
        answer: 'Once a student submits a record, it enters the faculty dashboard. A designated subject matter expert reviews the attached documents and either approves or requests refinements.'
    },
    {
        question: 'Are the digital certificates official?',
        answer: 'Yes, every achievement verified on this platform carries the institutional weight of SOEIT and can be included in official university dossiers for NAAC/NIRF audits.'
    },
    {
        question: 'Can I link my external profiles?',
        answer: 'Students can link their GitHub, LinkedIn, and Portfolio sites to their profile, creating a centralized hub for their professional engineering identity.'
    }
];


// Campus photos (750x500) from the CollegeBatch gallery. The old arkajainuniversity.ac.in
// links return 403 when loaded from another site, so they no longer show.
// Gazette notes: plain facts about how the portal works, credited to the desk that
// handles them (no invented people or quotes).
const testimonials = [
    { quote: "Every achievement you upload goes to faculty for review. Once it's approved, the record shows who verified it, when, and links to the proof.", author: "Verification Desk", role: "How approvals work", initial: "V" },
    { quote: "Your public portfolio stays off until you switch it on. Turn it on from your profile page when you're ready for recruiters and visitors to see it.", author: "Portfolio Desk", role: "Your profile, your choice", initial: "P" },
    { quote: "Faculty accounts are approved by an administrator before they can sign in, so only real faculty members can verify student achievements.", author: "Admin Desk", role: "Account approvals", initial: "A" },
    { quote: "Attach a certificate or proof file with each achievement. Clear, readable proof gets reviewed and approved faster.", author: "Verification Desk", role: "Upload tips", initial: "V" },
    { quote: "Upcoming hackathons and competitions added by the admin team appear on the home page and drop off automatically once their deadline passes.", author: "Opportunities Desk", role: "Competitions", initial: "O" },
    { quote: "All your verified certificates can be downloaded together as a single ZIP file from your portfolio page.", author: "Portfolio Desk", role: "Certificates", initial: "P" },
    { quote: "Your email address and phone number are never shown on your public portfolio, even when it is switched on.", author: "Privacy Desk", role: "What visitors see", initial: "P" },
    { quote: "New here? The user guide walks you through registering, uploading an achievement and sharing your portfolio, step by step.", author: "Help Desk", role: "Getting started", initial: "H" },
];

const heroImages = [
    "https://www.collegebatch.com/static/clg-gallery/arka-jain-university-jamshedpur-355561.webp", // main gate
    "https://www.collegebatch.com/static/clg-gallery/arka-jain-university-jamshedpur-355564.webp", // main building
    "https://www.collegebatch.com/static/clg-gallery/arka-jain-university-jamshedpur-355565.webp", // campus lawn
    "https://www.collegebatch.com/static/clg-gallery/arka-jain-university-jamshedpur-355563.webp", // academic blocks
    "https://www.collegebatch.com/static/clg-gallery/arka-jain-university-jamshedpur-355573.webp", // seminar hall
    "https://www.collegebatch.com/static/clg-gallery/arka-jain-university-jamshedpur-355583.webp"  // library
];

const LandingPage = () => {
    const [activeFaq, setActiveFaq] = useState(null);
    const [activeTestimonial, setActiveTestimonial] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [currentImg, setCurrentImg] = useState(0);

    // Auto-rotate hero images every 5s
    useEffect(() => {
        if (isPaused) return;
        const timer = setInterval(() => {
            setCurrentImg((prev) => (prev + 1) % heroImages.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [isPaused]);

    // Conditional profile fetch for logged-in users
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = sessionStorage.getItem('soeit_token');
                const isAuth = token && token !== 'null' && token !== 'undefined' && token.length > 10;

                if (isAuth) {
                    const { authAPI } = await import('../../services/api');
                    authAPI.getProfile().catch(() => { });
                }
            } catch { /* ignore silently */ }
        };
        checkAuth();
    }, []);

    const toggleFaq = (idx) => {
        setActiveFaq(activeFaq === idx ? null : idx);
    };

    // Gazette Daily Rotation Logic
    const [currentSet, setCurrentSet] = useState([]);

    useEffect(() => {
        setCurrentSet(testimonials);
    }, []);

    // Randomly rotate testimonials within the daily set every 8s
    useEffect(() => {
        if (isPaused || currentSet.length === 0) return;
        const timer = setInterval(() => {
            let nextIdx;
            do {
                nextIdx = Math.floor(Math.random() * currentSet.length);
            } while (nextIdx === activeTestimonial && currentSet.length > 1);
            setActiveTestimonial(nextIdx);
        }, 8000);
        return () => clearInterval(timer);
    }, [isPaused, activeTestimonial, currentSet]);

    // Open competitions (deadline not passed) managed by admins in Hackathon Monitoring
    const [competitions, setCompetitions] = useState([]);
    useEffect(() => {
        let cancelled = false;
        hackathonAPI.getUpcoming({ limit: 4 })
            .then((res) => { if (!cancelled) setCompetitions(res.data.data || []); })
            .catch(() => { if (!cancelled) setCompetitions([]); });
        return () => { cancelled = true; };
    }, []);

    return (
        <div className="landing-page">
            <PublicNavbar />

            {/* Hero Section - Static Content + Visual Slideshow */}
            <section className="hero-section">
                <div className="hero-mesh" />
                <div className="hero-glow" />

                <div className="container hero-container">
                    <div className="hero-content">
                        <div className="hero-badge">
                            <Shield size={14} className="text-brand-600" />
                            <span className="hero-badge-text">Official SOEIT Student Portal</span>
                        </div>

                        <h1 className="hero-title">
                            Empowering <br />
                            <span className="text-brand-emphasized">Engineering Excellence</span>
                        </h1>

                        <p className="hero-subtitle">
                            The premier hub for School of Engineering & IT (NAAC A) to track academic milestones, global competition wins, and professional growth.
                        </p>

                        <div className="flex gap-4 items-center">
                            <Link to="/login" className="btn btn-gold btn-lg">
                                Sign In to Get Started <ArrowRight size={18} />
                            </Link>
                            <Link to="/register" className="btn btn-secondary-yellow btn-lg">
                                Register Now
                            </Link>
                        </div>

                        <p className="hero-stat-note">
                            <strong>7,000+</strong> students across Arka Jain University
                        </p>
                    </div>

                    <div className="hero-visual">
                        <div
                            className="hero-collage"
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                            {/* Visual Slider - Nested in Collage Space */}
                            <div className="hero-main-img-slider">
                                {heroImages.map((img, idx) => (
                                    <img
                                        key={idx}
                                        src={img}
                                        alt={`Arka Jain University campus, photo ${idx + 1}`}
                                        className={`hero-main-img ${currentImg === idx ? 'active' : ''}`}
                                    />
                                ))}

                                {heroImages.length > 1 && (
                                    <div className="hero-img-indicators">
                                        {heroImages.map((_, idx) => (
                                            <div
                                                key={idx}
                                                className={`hero-img-dot ${currentImg === idx ? 'active' : ''}`}
                                                onClick={() => setCurrentImg(idx)}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Access Section (Unstop Style) */}
            <section className="quick-access-section">
                <div className="container">
                    <div className="quick-access-grid">
                        {quickLinks.map((link, idx) => {
                            const isUrlIcon = typeof link.icon === 'string';
                            const Icon = !isUrlIcon ? link.icon : null;
                            return (
                                <Link key={idx} to={link.to} className="quick-card">
                                    <div className="quick-icon" style={{ background: `${link.color}12`, color: link.color }}>
                                        {isUrlIcon ? (
                                            <img
                                                src={link.icon}
                                                alt={link.title}
                                                className="quick-img-icon"
                                            />
                                        ) : (
                                            <Icon size={24} />
                                        )}
                                    </div>
                                    <span className="quick-label">{link.title}</span>
                                    {!link.open && (
                                        <span className="quick-lock" title="Sign in required">
                                            <Lock size={11} aria-hidden="true" /> Sign in
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="marquee-container">
                <div className="marquee-content">
                    {/* University-wide Arka Jain University figures (2024-25), not portal usage */}
                    <div className="marquee-item">
                        <span className="marquee-val">2800+</span>
                        <span className="marquee-label">AJU PLACEMENTS TO DATE</span>
                        <Briefcase size={16} />
                    </div>
                    <div className="marquee-item">
                        <span className="marquee-val">₹23 LPA</span>
                        <span className="marquee-label">AJU HIGHEST PACKAGE</span>
                        <Trophy size={16} />
                    </div>
                    <div className="marquee-item">
                        <span className="marquee-val">7,000+</span>
                        <span className="marquee-label">STUDENTS ACROSS AJU</span>
                        <Users size={16} />
                    </div>
                    <div className="marquee-item">
                        <span className="marquee-val">500+</span>
                        <span className="marquee-label">AJU PLACEMENT OFFERS (2024)</span>
                        <Award size={16} />
                    </div>
                    <div className="marquee-item">
                        <span className="marquee-val">NAAC 'A'</span>
                        <span className="marquee-label">ACCREDITED UNIVERSITY</span>
                        <GraduationCap size={16} />
                    </div>
                    {/* Duplicate for seamless loop */}
                    <div className="marquee-item">
                        <span className="marquee-val">2800+</span>
                        <span className="marquee-label">AJU PLACEMENTS TO DATE</span>
                        <Briefcase size={16} />
                    </div>
                    <div className="marquee-item">
                        <span className="marquee-val">₹23 LPA</span>
                        <span className="marquee-label">AJU HIGHEST PACKAGE</span>
                        <Trophy size={16} />
                    </div>
                    <div className="marquee-item">
                        <span className="marquee-val">7,000+</span>
                        <span className="marquee-label">STUDENTS ACROSS AJU</span>
                        <Users size={16} />
                    </div>
                </div>
            </section>

            {/* Open competitions — only shown while at least one deadline is still ahead */}
            {competitions.length > 0 && (
                <section className="py-16 bg-white">
                    <div className="container">
                        <div className="section-header mb-8">
                            <span className="section-tag">Open competitions</span>
                            <h2 className="text-2xl md:text-3xl font-black text-gray-900">Explore <span className="text-brand-600">Opportunities</span></h2>
                        </div>

                        <div className="flex flex-wrap justify-center gap-6 md:gap-10">
                            {competitions.map((comp) => (
                                <div key={comp.id} className="comp-card snap-center mb-4">
                                    <div className="comp-image">
                                        {comp.img ? <img src={comp.img} alt="" loading="lazy" /> : <Trophy size={36} aria-hidden="true" />}
                                        {comp.badge && <div className="comp-badge">{comp.badge}</div>}
                                    </div>
                                    <div className="comp-content">
                                        <span className="comp-type">{comp.type}</span>
                                        <h3 className="comp-title">{comp.title}</h3>
                                        <div className="comp-meta">
                                            {comp.participants && comp.participants !== '0' && <span><Users size={14} /> {comp.participants}</span>}
                                            <span><Clock size={14} /> Closes {new Date(comp.closesAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                        </div>
                                        <a href={comp.link} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full rounded-lg bg-brand-600 border-none py-2 font-bold text-sm">
                                            View competition
                                        </a>
                                    </div>
                                    {comp.prize && (
                                        <div className="comp-footer">
                                            <div className="text-gray-500">Prize Pool</div>
                                            <div className="prize-pool">{comp.prize}</div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}



            {/* Questions Section */}

            {/* Testimonials — The SOEIT Gazette */}
            <section className="gazette-section">
                <div className="container">

                    {/* Masthead */}
                    <div className="gazette-masthead">
                        <div className="gazette-rule" />
                        <div className="gazette-masthead-inner">
                            <div className="gazette-edition">
                                Vol. {new Date().getFullYear()}
                            </div>
                            <h2 className="gazette-title">THE SOEIT GAZETTE</h2>
                            <div className="gazette-tagline">Guides · Verification · Portfolios</div>
                        </div>
                        <div className="gazette-rule" />
                        <div className="gazette-subline">
                            <span>DAILY EDITION</span>
                            <span className="gazette-dot">◆</span>
                            <span>FOR STUDENTS &amp; FACULTY</span>
                            <span className="gazette-dot">◆</span>
                            <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                        </div>
                        <div className="gazette-rule gazette-rule-thin" />
                    </div>

                    {/* Newspaper Grid */}
                    <div
                        className="gazette-grid"
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                    >
                        {/* Featured Column */}
                        <div className="gazette-feature-col">
                            <div className="gazette-label">FROM THE DESK</div>

                            {currentSet.length > 0 && (
                                <>
                                    <p className="gazette-feature-quote" key={activeTestimonial}>
                                        {currentSet[activeTestimonial].quote}
                                    </p>
                                    <div className="gazette-byline">
                                        <div className="gazette-byline-avatar">
                                            {currentSet[activeTestimonial].initial}
                                        </div>
                                        <div>
                                            <div className="gazette-byline-name">— {currentSet[activeTestimonial].author}</div>
                                            <div className="gazette-byline-role">{currentSet[activeTestimonial].role}</div>
                                        </div>
                                    </div>
                                </>
                            )}
                            {/* Nav arrows */}
                            <div className="gazette-nav">
                                <button className="gazette-nav-btn" onClick={() => setActiveTestimonial((prev) => (prev - 1 + currentSet.length) % currentSet.length)}>
                                    ← Prev
                                </button>
                                <span className="gazette-nav-count">
                                    {String(activeTestimonial + 1).padStart(2, '0')} of {String(currentSet.length).padStart(2, '0')}
                                </span>
                                <button className="gazette-nav-btn" onClick={() => setActiveTestimonial((prev) => (prev + 1) % currentSet.length)}>
                                    Next →
                                </button>
                            </div>
                        </div>

                        {/* Column Divider */}
                        <div className="gazette-col-divider" />

                        {/* Sidebar Column */}
                        <div className="gazette-sidebar-col">
                            <div className="gazette-label">ALSO IN THIS EDITION</div>
                            {currentSet.length > 0 && [1, 2, 3].map((offset) => {
                                const idx = (activeTestimonial + offset) % currentSet.length;
                                return (
                                    <div key={idx} className="gazette-snippet" onClick={() => setActiveTestimonial(idx)}>

                                        <p className="gazette-snippet-text">
                                            {currentSet[idx].quote.slice(0, 100)}…
                                        </p>
                                        <div className="gazette-snippet-author">
                                            — {currentSet[idx].author}
                                            <span className="gazette-snippet-role">, {currentSet[idx].role}</span>
                                        </div>
                                        {offset < 3 && <div className="gazette-snippet-divider" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                </div>
            </section>

            {/* Ecosystem Section */}
            <section className="ecosystem-section py-24 bg-gray-50 border-t">
                <div className="container">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold mb-4 text-gray-900">Connected to the <span className="text-brand-600">Global Tech Ecosystem</span></h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">We integrate with industry-leading platforms to ensure your achievements are recognized beyond the university campus.</p>
                    </div>
                </div>

                <div className="ecosystem-marquee-container">
                    <div className="ecosystem-reel">
                        {/* Original Set */}
                        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="GitHub">
                            <img src="https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/github-icon.png" alt="GitHub" className="ecosystem-logo" />
                        </a>
                        <a href="https://leetcode.com" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="LeetCode">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/8/8e/LeetCode_Logo_1.png" alt="LeetCode" className="ecosystem-logo" />
                        </a>

                        <a href="https://coursera.org" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="Coursera">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Coursera_logo_%282020%29.svg/3840px-Coursera_logo_%282020%29.svg.png" alt="Coursera" className="ecosystem-logo" />
                        </a>
                        <a href="https://hackerrank.com" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="HackerRank">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/6/65/HackerRank_logo.png" alt="HackerRank" className="ecosystem-logo" />
                        </a>
                        <a href="https://geeksforgeeks.org" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="GeeksForGeeks">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/e/eb/GeeksForGeeks_logo.png" alt="GeeksForGeeks" className="ecosystem-logo" />
                        </a>
                        {/* Duplicate Set for Infinite Scroll */}
                        <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="GitHub">
                            <img src="https://uxwing.com/wp-content/themes/uxwing/download/brands-and-social-media/github-icon.png" alt="GitHub" className="ecosystem-logo" />
                        </a>
                        <a href="https://leetcode.com" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="LinkedIn">
                            <img src="https://miro.medium.com/1*kBWo_GWrG58h28kDHwnBfg.png" alt="Leetcode" className="ecosystem-logo" />
                        </a>

                        <a href="https://coursera.org" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="Coursera">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Coursera_logo_%282020%29.svg/3840px-Coursera_logo_%282020%29.svg.png" alt="Coursera" className="ecosystem-logo" />
                        </a>
                        <a href="https://hackerrank.com" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="HackerRank">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/6/65/HackerRank_logo.png" alt="HackerRank" className="ecosystem-logo" />
                        </a>
                        <a href="https://geeksforgeeks.org" target="_blank" rel="noopener noreferrer" className="ecosystem-item" title="GeeksForGeeks">
                            <img src="https://upload.wikimedia.org/wikipedia/commons/e/eb/GeeksForGeeks_logo.png" alt="GeeksForGeeks" className="ecosystem-logo" />
                        </a>
                    </div>
                </div>
            </section>

            {/* Highlight Achievements Section */}
            <section className="achievement-highlight-section py-24">
                <div className="container">
                    <div className="achievement-highlight-content-vertical">
                        {/* Quote & Description */}
                        <div className="achievement-highlight-text-full">

                            <h2 className="achievement-highlight-title">
                                Make Your <span className="text-brand-600">Achievement</span> a Highlight
                            </h2>
                            <p className="achievement-highlight-quote">
                                Every project you complete, every certificate you earn, and every milestone you achieve deserves to be recognized and celebrated. We don't just track your accomplishments—we validate them with official badges that tell your professional story.
                            </p>



                            <Link to="/register" className="btn btn-primary btn-lg mt-8">
                                Start Earning Badges Today
                            </Link>
                        </div>

                        {/* Badge Carousel - Horizontal Line */}
                        <div className="achievement-badges-carousel">
                            {[
                                { url: '/badge.webp', label: 'Achievement' },
                                { url: '/education.webp', label: 'Education' },
                                { url: '/hackathon.webp', label: 'Hackathon' },
                                { url: '/technical.webp', label: 'Technical' },
                                { url: '/workshop.webp', label: 'Workshop' }
                            ].map((badge, idx) => (
                                <div key={idx} className="achievement-badge-item">
                                    <img
                                        src={badge.url}
                                        alt={`${badge.label} Badge`}
                                        className="achievement-badge-image"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Mobile App */}
            <section className="app-download-section" id="get-app">
                <div className="container">
                    <div className="app-download-card">
                        <div className="app-download-copy">
                            <div className="app-download-badge">
                                <Smartphone size={15} /> SOEIT Portal App
                            </div>
                            <h2 className="app-download-title">
                                Your achievements, <span>in your pocket.</span>
                            </h2>
                            <p className="app-download-desc">
                                Upload certificates from your phone, track verification and activity points, and get notified the moment faculty review your work. Same account, same data as the website.
                            </p>
                            <ul className="app-download-points">
                                <li><CircleCheck size={18} /> Native Android app, fast and lightweight</li>
                                <li><Bell size={18} /> Notices, events and verification updates</li>
                                <li><MonitorSmartphone size={18} /> Also installs on laptops and iPhone as a web app</li>
                            </ul>
                            <div className="app-download-actions">
                                <a href={ANDROID_APK_URL} className="app-btn app-btn-primary" rel="noopener">
                                    <Download size={20} />
                                    <span>
                                        <small>Download for</small>
                                        Android (APK)
                                    </span>
                                </a>
                                <button
                                    type="button"
                                    className="app-btn app-btn-ghost"
                                    onClick={() => window.dispatchEvent(new Event('soeit-install-request'))}
                                >
                                    <MonitorSmartphone size={20} />
                                    <span>
                                        <small>Phone or laptop</small>
                                        Install Web App
                                    </span>
                                </button>
                            </div>
                            <p className="app-download-note">
                                Android 8.0 or newer. If your phone asks, allow &ldquo;Install unknown apps&rdquo; for your browser.
                            </p>
                        </div>
                        <div className="app-download-visual" aria-hidden="true">
                            <div className="app-phone">
                                <div className="app-phone-notch" />
                                <div className="app-phone-screen">
                                    <img src="/icon-192.png" alt="" className="app-phone-icon" />
                                    <strong>SOEIT Portal</strong>
                                    <span>Arka Jain University</span>
                                    <div className="app-phone-stat"><Trophy size={16} /> 120 activity points</div>
                                    <div className="app-phone-stat"><CircleCheck size={16} /> 8 verified achievements</div>
                                    <div className="app-phone-stat"><Award size={16} /> Silver tier</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Support & Manual CTA */}
            <section className="py-20 bg-white">
                <div className="container">
                    <div className="cta-support-card cta-education-theme">
                        {/* Decorative Circles */}
                        <div className="cta-circle-top"></div>
                        <div className="cta-circle-bottom"></div>

                        <div className="relative z-10 text-center flex flex-col items-center">
                            <div className="cta-support-badge">
                                <CircleHelp size={16} /> Need Assistance?
                            </div>
                            <h2 className="cta-support-title">
                                New to the <span className="text-brand-100">SOEIT Portal?</span>
                            </h2>
                            <p className="cta-support-desc">
                                Read the user guide to learn the achievement verification workflow, or contact the support team if you need technical help.
                            </p>
                            <div className="cta-support-actions">
                                <Link to="/manual" className="btn btn-light btn-lg">
                                    <BookOpen size={22} /> View User Guide
                                </Link>
                                <Link to="/support" className="btn btn-outline-light btn-lg">
                                    <CircleHelp size={22} /> Contact Support
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>


            {/* FAQ Section Redesign */}
            <section className="faq-section-new py-24">
                <div className="container faq-container">
                    <div className="faq-left">
                        <div className="faq-badge-minimal">
                            <CircleHelp size={14} className="faq-badge-icon" />
                            <span>FAQs</span>
                        </div>
                        <h2 className="faq-title-large">Frequently Asked Questions</h2>
                    </div>

                    <div className="faq-right">
                        <div className="faq-accordion-minimal">
                            {faqs.map((faq, idx) => (
                                <div key={idx} className={`faq-item-minimal ${activeFaq === idx ? 'active' : ''}`}>
                                    <button className="faq-question-minimal" onClick={() => toggleFaq(idx)}>
                                        <span className="faq-q-text-minimal">{faq.question}</span>
                                        <div className="faq-icon-minimal">
                                            <Plus size={20} className={activeFaq === idx ? 'rotate-45' : ''} />
                                        </div>
                                    </button>
                                    {activeFaq === idx && (
                                        <div className="faq-answer-minimal">
                                            <p>{faq.answer}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    );
};

export default LandingPage;
