import { useEffect, useState } from 'react';
import { X, Share, EllipsisVertical } from 'lucide-react';

// "Install the app" prompt for phones and laptops.
// Chrome, Edge, Samsung Internet and other Chromium browsers fire `beforeinstallprompt`;
// iPhone/iPad Safari has no install API, so there we show the Add to Home Screen steps.
// Other parts of the site can open it with: window.dispatchEvent(new Event('soeit-install-request')).
const DISMISS_KEY = 'install_banner_dismissed_at';
const SNOOZE_DAYS = 7;

const isStandalone = () =>
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;

const isIos = () =>
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const recentlyDismissed = () => {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at > 0 && Date.now() - at < SNOOZE_DAYS * 24 * 60 * 60 * 1000;
};

const InstallAppBanner = () => {
    const [deferred, setDeferred] = useState(null);
    const [visible, setVisible] = useState(false);
    // 'ios' = Share steps, 'menu' = browser menu steps, 'installed' = already running as an app
    const [manualMode, setManualMode] = useState(null);

    useEffect(() => {
        // Only the automatic pop-up is held back; the explicit request always works.
        const autoAllowed = !isStandalone() && !recentlyDismissed();
        let cookieDone = !!localStorage.getItem('cookie_consent');
        let timer;

        // Wait until the cookie banner is out of the way so the two never stack.
        const reveal = () => {
            if (!autoAllowed) return;
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (cookieDone) setVisible(true);
            }, 2500);
        };

        const onPrompt = (e) => {
            if (!autoAllowed) {
                setDeferred(e);
                return;
            }
            // Hold the native prompt so our custom banner can trigger e.prompt() after cookie consent.
            e.preventDefault();
            setDeferred(e);
            reveal();
        };
        const onInstalled = () => {
            setVisible(false);
            setDeferred(null);
        };
        const onCookieClosed = () => {
            cookieDone = true;
            reveal();
        };
        const onRequest = () => {
            clearTimeout(timer);
            if (isStandalone()) setManualMode('installed');
            else if (isIos()) setManualMode('ios');
            else setManualMode('menu'); // shown only when the browser gave no install prompt
            setVisible(true);
        };

        window.addEventListener('beforeinstallprompt', onPrompt);
        window.addEventListener('appinstalled', onInstalled);
        window.addEventListener('cookie-consent-closed', onCookieClosed);
        window.addEventListener('soeit-install-request', onRequest);

        if (isIos() && autoAllowed) {
            timer = setTimeout(() => {
                if (cookieDone) {
                    setManualMode('ios');
                    setVisible(true);
                }
            }, 2500);
        }

        return () => {
            clearTimeout(timer);
            window.removeEventListener('beforeinstallprompt', onPrompt);
            window.removeEventListener('appinstalled', onInstalled);
            window.removeEventListener('cookie-consent-closed', onCookieClosed);
            window.removeEventListener('soeit-install-request', onRequest);
        };
    }, []);

    const dismiss = () => {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
        setVisible(false);
        setManualMode(null);
    };

    const install = async () => {
        if (!deferred) return;
        deferred.prompt();
        const { outcome } = await deferred.userChoice;
        setDeferred(null);
        if (outcome === 'accepted') setVisible(false);
        else dismiss();
    };

    const mode = manualMode === 'installed' ? 'installed' : deferred ? 'prompt' : manualMode;
    if (!visible || !mode) return null;

    let subtitle;
    if (mode === 'prompt') {
        subtitle = <>Smooth app for phone &amp; laptop</>;
    } else if (mode === 'ios') {
        subtitle = (
            <>
                Tap <Share size={13} aria-label="Share" className="install-banner-inline" /> then
                {' '}&ldquo;Add to Home Screen&rdquo;
            </>
        );
    } else if (mode === 'menu') {
        subtitle = (
            <>
                Open the browser menu <EllipsisVertical size={13} aria-label="menu" className="install-banner-inline" />
                {' '}and choose &ldquo;Install app&rdquo;
            </>
        );
    } else {
        subtitle = <>You are already using the installed app</>;
    }

    return (
        <div className="install-banner" role="dialog" aria-labelledby="install-banner-title">
            <img src="/icon-192.png" alt="" className="install-banner-icon" width="52" height="52" />
            <div className="install-banner-text">
                <strong id="install-banner-title">Install SOEIT Portal App</strong>
                <span>{subtitle}</span>
            </div>
            {mode === 'prompt' && (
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
