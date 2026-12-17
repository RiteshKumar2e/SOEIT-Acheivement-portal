import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seoFor } from '../../seo/routes';

/** Finds or creates a <meta>/<link> in <head> and sets one attribute. */
const setTag = (selector, create, attr, value) => {
    let el = document.head.querySelector(selector);
    if (!el) {
        el = create();
        document.head.appendChild(el);
    }
    el.setAttribute(attr, value);
};
const meta = (key, value, keyAttr = 'name') =>
    setTag(`meta[${keyAttr}="${key}"]`, () => {
        const m = document.createElement('meta');
        m.setAttribute(keyAttr, key);
        return m;
    }, 'content', value);

/**
 * Keeps title, description, canonical URL, robots and social tags in sync with the route.
 * (Static copies of these tags are also written into each public page at build time.)
 */
export default function Seo() {
    const { pathname } = useLocation();
    useEffect(() => {
        const s = seoFor(pathname);
        document.title = s.title;
        meta('description', s.description);
        meta('robots', s.index ? 'index, follow' : 'noindex, nofollow');
        setTag('link[rel="canonical"]', () => {
            const l = document.createElement('link');
            l.rel = 'canonical';
            return l;
        }, 'href', s.canonical);
        meta('og:title', s.title, 'property');
        meta('og:description', s.description, 'property');
        meta('og:url', s.canonical, 'property');
        meta('twitter:title', s.title);
        meta('twitter:description', s.description);
    }, [pathname]);
    return null;
}
