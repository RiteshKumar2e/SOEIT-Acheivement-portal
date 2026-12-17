import { useEffect, useState } from 'react';
import { X, Share } from 'lucide-react';

// "Install the app" prompt for phones and laptops.
// Chrome, Edge, Samsung Internet and other Chromium browsers fire `beforeinstallprompt`;
// iPhone/iPad Safari has no install API, so there we show the Add to Home Screen steps.
const DISMISS_KEY = 'install_banner_dismissed_at';
const SNOOZE_DAYS = 7;

const isStandalone = () =>
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIos = () =>
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const recentlyDismissed = () => {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at && Date.now() - at < SNOOZE_DAYS * 24 * 60 * 60 * 1000;
};

const InstallAppBanner = () => {
    const [deferred, setDeferred] = useState(null);
    const [iosHelp] = useState(() => isIos() && !isStandalone());
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (isStandalone() || recentlyDismissed()) return undefined;

        // Wait until the cookie banner is out of the way so the two never stack.
        let timer;
        let cookieDone = !!localStorage.getItem('cookie_consent');
        const reveal = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (cookieDone) setVisible(true);
            }, 2500);
        };
        const onCookieClosed = () => {
            cookieDone = true;
            reveal();
        };

        const onPrompt = (e) => {
            e.preventDefault();
            setDeferred(e);
            reveal();
        };
        const onInstalled = () => {
            setVisible(false);
            setDeferred(null);
        };

        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        window.addEventListener('cookie-consent-closed', onCookieClosed);

        if (iosHelp) reveal();

        return () => {
            clearTimeout(timer);
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
            window.removeEventListener('cookie-consent-closed', onCookieClosed);
        };
    }, [iosHelp]);

    const dismiss = () => {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
        setVisible(false);
    };

    const install = async () => {
        if (!deferred) return;
        deferred.prompt();
        const { outcome } = await deferred.userChoice;
        setDeferred(null);
        if (outcome === 'accepted') setVisible(false);
        else dismiss();
    };

    if (!visible || (!deferred && !iosHelp)) return null;

    return (
        <div className="install-banner" role="dialog" aria-labelledby="install-banner-title">
            <img src="/icon-192.png" alt="" className="install-banner-icon" width="52" height="52" />
            <div className="install-banner-text">
                <strong id="install-banner-title">Install SOEIT Portal App</strong>
                {deferred ? (
                    <span>Smooth app for phone &amp; laptop</span>
                ) : (
                    <span>
                        Tap <Share size={13} aria-label="Share" className="install-banner-inline" /> then
                        {' '}&ldquo;Add to Home Screen&rdquo;
                    </span>
                )}
            </div>
            {deferred && (
                <button type="button" className="install-banner-btn" onClick={install}>
                    INSTALL
                </button>
            )}
            <button type="button" className="install-banner-close" onClick={dismiss} aria-label="Not now">
                <X size={16} />
            </button>
        </div>
    );
};

export default InstallAppBanner;
