import { useState, useEffect } from 'react';
import { Cookie, X } from 'lucide-react';
import { Link } from 'react-router-dom';

// Same storage keys as the Privacy Preferences page, so both stay in sync.
const OPTIONAL = [
    { key: 'functional', label: 'Functional', desc: 'Remember settings such as filters and layout choices.' },
    { key: 'analytics', label: 'Analytics', desc: 'Help us understand how the portal is used so we can improve it.' },
    { key: 'marketing', label: 'Marketing', desc: 'Announcements about events and opportunities.' },
];

const readPrefs = () =>
    Object.fromEntries(OPTIONAL.map(({ key }) => [key, localStorage.getItem(`pref_${key}`) === 'true']));

const CookieConsent = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [customizing, setCustomizing] = useState(false);
    const [prefs, setPrefs] = useState(readPrefs);

    useEffect(() => {
        if (!localStorage.getItem('cookie_consent')) {
            const timer = setTimeout(() => setIsVisible(true), 1500);
            return () => clearTimeout(timer);
        }
    }, []);

    const save = (choice, values) => {
        OPTIONAL.forEach(({ key }) => localStorage.setItem(`pref_${key}`, String(!!values[key])));
        localStorage.setItem('cookie_consent', choice);
        close();
    };

    const close = () => {
        setIsVisible(false);
        window.dispatchEvent(new Event('cookie-consent-closed'));
    };

    const all = (on) => Object.fromEntries(OPTIONAL.map(({ key }) => [key, on]));

    if (!isVisible) return null;

    return (
        <div className="cookie-consent-fixed" role="dialog" aria-modal="false" aria-labelledby="cookie-title">
            <div className="cookie-content-wrapper">
                <div className="cookie-info">
                    <div className="cookie-icon-box">
                        <Cookie size={24} className="text-brand-600" aria-hidden="true" />
                    </div>
                    <div className="cookie-text-base">
                        <h4 id="cookie-title" className="cookie-title">We value your privacy</h4>
                        <p className="cookie-desc">
                            Essential storage keeps you signed in and the portal working. Optional categories stay off unless you allow them.{' '}
                            <Link to="/cookies" className="cookie-link">Learn more</Link>
                        </p>

                        {customizing && (
                            <fieldset className="cookie-prefs">
                                <legend className="sr-only">Cookie categories</legend>
                                <label className="cookie-pref">
                                    <input type="checkbox" checked disabled />
                                    <span>
                                        <strong>Essential</strong> (always on)
                                        <small>Sign-in session and security. Required for the portal to work.</small>
                                    </span>
                                </label>
                                {OPTIONAL.map(({ key, label, desc }) => (
                                    <label key={key} className="cookie-pref">
                                        <input
                                            type="checkbox"
                                            checked={prefs[key]}
                                            onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                                        />
                                        <span>
                                            <strong>{label}</strong>
                                            <small>{desc}</small>
                                        </span>
                                    </label>
                                ))}
                            </fieldset>
                        )}
                    </div>
                </div>

                <div className="cookie-actions">
                    <button type="button" onClick={() => save('rejected', all(false))} className="btn-decline">
                        Reject all
                    </button>
                    {customizing ? (
                        <button type="button" onClick={() => save('custom', prefs)} className="btn-decline">
                            Save choices
                        </button>
                    ) : (
                        <button type="button" onClick={() => setCustomizing(true)} className="btn-decline" aria-expanded={customizing}>
                            Customize
                        </button>
                    )}
                    <button type="button" onClick={() => save('accepted', all(true))} className="btn-accept">
                        Accept all
                    </button>
                </div>

                <button type="button" onClick={close} className="cookie-close-btn" aria-label="Close (ask again next visit)">
                    <X size={18} />
                </button>
            </div>
        </div>
    );
};

export default CookieConsent;
