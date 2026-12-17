import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'SOEIT Achievements Portal';

// Exact paths first; prefixes (ending in "/") match dynamic routes like /portfolio/:userId.
const TITLES = {
  '/': SITE,
  '/about': 'About',
  '/features': 'Features',
  '/how-it-works': 'How It Works',
  '/contact': 'Contact Us',
  '/public-portfolio': 'Student Portfolios',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms of Service',
  '/support': 'Support',
  '/manual': 'User Manual',
  '/accessibility': 'Accessibility',
  '/privacy-preferences': 'Privacy Preferences',
  '/cookies': 'Cookie Preferences',
  '/login': 'Login',
  '/admin-login': 'Admin Login',
  '/register': 'Create Account',
  '/forgot-password': 'Forgot Password',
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

const PREFIXES = [
  ['/achievements/edit/', 'Edit Achievement'],
  ['/reset-password/', 'Reset Password'],
  ['/portfolio/', 'Student Portfolio'],
];

const titleFor = (pathname) => {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const page = TITLES[path] ?? PREFIXES.find(([prefix]) => path.startsWith(prefix))?.[1] ?? 'Page Not Found';
  return page === SITE ? SITE : `${page} | ${SITE}`;
};

/** Keeps the browser tab title in sync with the current route. */
export default function PageTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);
  return null;
}
