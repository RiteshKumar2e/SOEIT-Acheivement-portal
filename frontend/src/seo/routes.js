/**
 * Single source of truth for page titles, descriptions and indexing rules.
 * Used at runtime (src/components/common/Seo.jsx) and at build time
 * (scripts/prerender-seo.mjs writes a static HTML file per public page so crawlers and
 * link previews get the right tags without running JavaScript).
 *
 * Rules: only public information pages are indexable. Sign-in pages, dashboards, admin
 * screens and individual student portfolios are "noindex" (robots.txt is not access control;
 * private pages are protected by sign-in on the server).
 */

export const SITE_URL = 'https://soeit-acheivement-portal.vercel.app';
export const SITE_NAME = 'SOEIT Achievements Portal';
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;

const DEFAULT_DESCRIPTION =
    'Submit, verify and showcase academic and extracurricular achievements at the School of Engineering & IT, Arka Jain University.';

/** Public, indexable pages. `title` is the page name (the site name is appended). */
export const PUBLIC_PAGES = {
    '/': {
        title: 'SOEIT Achievements Portal | Arka Jain University',
        fullTitle: true,
        description:
            'The SOEIT Achievements Portal lets students of the School of Engineering & IT, Arka Jain University submit achievements, get them verified by faculty and share a verified portfolio.',
        heading: 'SOEIT Achievements Portal',
        changefreq: 'weekly',
        priority: '1.0',
    },
    '/about': {
        title: 'About',
        description: 'About the SOEIT Achievements Portal: a centralised achievement management platform for the School of Engineering & IT at Arka Jain University.',
        heading: 'About SOEIT Portal',
        changefreq: 'monthly',
        priority: '0.8',
    },
    '/features': {
        title: 'Features',
        description: 'Features of the SOEIT Achievements Portal for students and faculty: achievement uploads, faculty verification, activity points, reports and public portfolios.',
        heading: 'Built for Real Institutional Use',
        changefreq: 'monthly',
        priority: '0.8',
    },
    '/how-it-works': {
        title: 'How It Works',
        description: 'How the SOEIT Achievements Portal works: from registration to a verified digital portfolio in six steps.',
        heading: 'How It Works',
        changefreq: 'monthly',
        priority: '0.7',
    },
    '/public-portfolio': {
        title: 'Student Portfolios',
        description: 'Explore verified achievements of SOEIT students who have chosen to make their portfolio public.',
        heading: 'Public Portfolios',
        changefreq: 'daily',
        priority: '0.7',
    },
    '/contact': {
        title: 'Contact Us',
        description: 'Contact the SOEIT Achievements Portal team with questions about the portal.',
        heading: 'Get in Touch',
        changefreq: 'yearly',
        priority: '0.5',
    },
    '/support': {
        title: 'Support',
        description: 'Help with achievements, verification and technical issues on the SOEIT Achievements Portal.',
        heading: 'Portal Support',
        changefreq: 'monthly',
        priority: '0.5',
    },
    '/manual': {
        title: 'User Manual',
        description: 'Guides for students and faculty on using the SOEIT Achievements Portal.',
        heading: 'Portal Knowledge Base',
        changefreq: 'monthly',
        priority: '0.5',
    },
    '/privacy': {
        title: 'Privacy Policy',
        description: 'How the SOEIT Achievements Portal collects, uses and protects personal information.',
        heading: 'Privacy Policy',
        changefreq: 'yearly',
        priority: '0.3',
    },
    '/terms': {
        title: 'Terms of Service',
        description: 'Terms that apply when using the SOEIT Achievements Portal.',
        heading: 'Terms of Service',
        changefreq: 'yearly',
        priority: '0.3',
    },
    '/accessibility': {
        title: 'Accessibility',
        description: 'Accessibility statement of the SOEIT Achievements Portal.',
        heading: 'Accessibility Statement',
        changefreq: 'yearly',
        priority: '0.3',
    },
};

/** Pages that exist publicly but must not appear in search results. */
const NOINDEX_PAGES = {
    '/login': 'Login',
    '/admin-login': 'Admin Login',
    '/register': 'Create Account',
    '/forgot-password': 'Forgot Password',
    '/privacy-preferences': 'Privacy Preferences',
    '/cookies': 'Cookie Preferences',
};

/** Signed-in pages (all noindex). */
const PRIVATE_TITLES = {
    '/profile': 'My Profile',
    '/events': 'Events',
    '/dashboard': 'Dashboard',
    '/achievements': 'My Achievements',
    '/achievements/upload': 'Upload Achievement',
    '/courses': 'My Courses',
    '/internships': 'My Internships',
    '/internship-opportunities': 'Internship Opportunities',
    '/hackathons': 'Hackathons',
    '/projects': 'My Projects',
    '/admin/dashboard': 'Admin Dashboard',
    '/faculty/dashboard': 'Faculty Dashboard',
    '/admin/verify': 'Verify Achievements',
    '/admin/achievements': 'All Achievements',
    '/admin/students': 'Student Management',
    '/admin/reports': 'Reports',
    '/admin/courses': 'Student Courses',
    '/admin/internships': 'Student Internships',
    '/admin/projects': 'Student Projects',
    '/faculty/projects': 'Student Projects',
    '/admin/manage-internships': 'Manage Internship Postings',
    '/faculty/manage-internships': 'Manage Internship Postings',
    '/admin/hackathons': 'Hackathon Monitoring',
    '/admin/faculty': 'Faculty Management',
};

const NOINDEX_PREFIXES = [
    ['/achievements/edit/', 'Edit Achievement'],
    ['/reset-password/', 'Reset Password'],
    // Individual student portfolios are opt-in and shareable by link, but kept out of search engines.
    ['/portfolio/', 'Student Portfolio'],
];

const normalise = (pathname) => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);

/**
 * Meta for a path: { title, description, canonical, index }.
 * Unknown paths are treated as "not found" (noindex).
 */
export const seoFor = (rawPath) => {
    const path = normalise(rawPath || '/');
    const pub = PUBLIC_PAGES[path];
    if (pub) {
        return {
            title: pub.fullTitle ? pub.title : `${pub.title} | ${SITE_NAME}`,
            description: pub.description,
            canonical: `${SITE_URL}${path === '/' ? '/' : path}`,
            index: true,
        };
    }
    const page =
        NOINDEX_PAGES[path] ??
        PRIVATE_TITLES[path] ??
        NOINDEX_PREFIXES.find(([prefix]) => path.startsWith(prefix))?.[1];
    return {
        title: `${page ?? 'Page Not Found'} | ${SITE_NAME}`,
        description: DEFAULT_DESCRIPTION,
        // /cookies is an alias of /privacy-preferences
        canonical: `${SITE_URL}${path === '/cookies' ? '/privacy-preferences' : path}`,
        index: false,
    };
};

/** Structured data for the home page, limited to facts shown on the site. */
export const homeStructuredData = () => [
    {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        inLanguage: 'en-IN',
    },
    {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: 'School of Engineering & IT (SOEIT), Arka Jain University',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon-512.png`,
        parentOrganization: {
            '@type': 'CollegeOrUniversity',
            name: 'Arka Jain University',
            url: 'https://arkajainuniversity.ac.in/',
        },
    },
];
