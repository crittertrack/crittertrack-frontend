import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Share, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import i18n from '../i18n';

// Fills a translated sentence that contains placeholders for the Share icon (\u0001) and the bold
// "Add to Home Screen" label (\u0002), so word order can differ per language.
const renderWithBold = (text) => String(text).split(/(\u0001|\u0002)/).map((part, i) => {
  if (part === '\u0001') return <Share key={i} size={14} className="inline-block align-middle mx-0.5 text-blue-500" />;
  if (part === '\u0002') return <strong key={i}>{i18n.t('auth.installAddToHomeScreen')}</strong>;
  return part;
});

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const isSafari = () => /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

// The browser only ever fires 'beforeinstallprompt' ONCE per page load (Windows/Android
// Chrome/Edge — iOS Safari never fires it at all, see isIOSSafari below). Whichever listener
// happens to be attached at that moment gets it. InstallPWA is mounted in multiple places
// (for example, the login screen and an authenticated-page banner) at different times, so
// capturing the event into per-component React state meant only whichever instance existed
// at that single moment could ever use it — e.g. the login screen captured it, then unmounted
// on login, and the banner's later instance had nothing to trigger, so its button/link just
// silently did nothing on Windows/desktop Chrome. Capturing it into this module-level store
// instead (registered once, immediately on import) means every InstallPWA instance — no
// matter when it mounts — can read the same captured event.
let capturedInstallPrompt = null;
const promptListeners = new Set();
window.addEventListener('beforeinstallprompt', (e) => {
  // Capture the install prompt event for later use (e.g. showing the install prompt
  // on user click). The browser may auto-show the prompt on some platforms, so we
  // defer preventDefault() until the user actively triggers the install flow. If
  // prompt() isn't called after ~30s the event is discarded to avoid the Chrome
  // warning about preventDefault() without a subsequent prompt().
  capturedInstallPrompt = e;
  const timeout = setTimeout(() => {
    if (capturedInstallPrompt) {
      capturedInstallPrompt = null;
      promptListeners.forEach((listener) => listener(null));
    }
  }, 30000);
  promptListeners.add(() => clearTimeout(timeout));
});

// compact=true renders just a small text link instead of the full button+info-toggle UI —
// both share the exact same install/guide logic below, just different trigger markup.
const InstallPWA = ({ compact = false, compactLabel, compactClassName = '' }) => {
    const { t } = useTranslation();
    const label = compactLabel || t('auth.installLabel');
    const [installPrompt, setInstallPrompt] = useState(capturedInstallPrompt);
    const [isInstalled, setIsInstalled] = useState(false);
    const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Covers the case where the event already fired (and was captured above) before this
    // particular instance mounted — plus stays subscribed in case it fires later instead.
    if (capturedInstallPrompt) setInstallPrompt(capturedInstallPrompt);
    promptListeners.add(setInstallPrompt);
    return () => promptListeners.delete(setInstallPrompt);
  }, []);

  // Already running as the installed native app — no "Install App" prompt to show.
  if (Capacitor.isNativePlatform()) return null;

  const handleInstallClick = async () => {
    if (isIOS() || isSafari()) {
      setShowIOSGuide(true);
      return;
    }
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setIsInstalled(true);
    // The prompt is single-use — clear the shared store too so every other mounted
    // instance (e.g. both the login screen's button and the banner's link, if somehow
    // both were on screen) also reflects that it's been consumed.
    capturedInstallPrompt = null;
    promptListeners.forEach((listener) => listener(null));
  };

  if (isInstalled) return null;

  const isIOSSafari = isIOS() || (isSafari() && !installPrompt);

  const iosGuideModal = showIOSGuide && (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4" onClick={() => setShowIOSGuide(false)}>
      <div className="bg-white rounded-2xl shadow-2xl p-5 w-full max-w-sm mb-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800">{t('auth.installAddToHomeScreen')}</h3>
          <button onClick={() => setShowIOSGuide(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
        </div>
        <ol className="space-y-3 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="bg-purple-100 text-purple-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
            <span>{renderWithBold(t('uiLeftovers.installIos1', { share: '\u0001', label: '\u0002' }))}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="bg-purple-100 text-purple-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
            <span>{renderWithBold(t('uiLeftovers.installIos2', { label: '\u0002' }))}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="bg-purple-100 text-purple-700 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
            <span>{renderWithBold(t('uiLeftovers.installIos3', { label: '\u0002' }))}</span>
          </li>
        </ol>
        <p className="text-xs text-gray-400 mt-3">{t('auth.installCreateIcon')}</p>
      </div>
    </div>
  );

  if (compact) {
    // No disabled/greyed-out state here (unlike the full button below) — on unsupported
    // browsers this just silently no-ops on click, which is fine for a low-emphasis link.
    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className={compactClassName || 'text-xs font-medium text-white/90 hover:text-white underline underline-offset-2 transition'}
        >
          {label}
        </button>
        {iosGuideModal}
      </>
    );
  }

  return (
    <>
      <div className="mx-auto w-full max-w-[320px]">
        <button
          type="button"
          onClick={handleInstallClick}
          disabled={!installPrompt && !isIOSSafari}
          aria-label={t('auth.installAddToHome')}
          className={`flex aspect-[239/71] w-full items-center justify-center gap-2 rounded-xl border-2 px-4 text-center font-semibold transition duration-150 ${
            installPrompt || isIOSSafari
              ? 'bg-purple-100 hover:bg-purple-200 text-purple-800 border-purple-300 cursor-pointer'
              : 'bg-gray-100 text-gray-500 border-gray-200 cursor-default'
          }`}
        >
          <Download size={20} className="flex-shrink-0" />
          <span className="flex min-w-0 flex-col items-start leading-tight">
            <span className="text-sm font-bold">{t('auth.installAddToHome')}</span>
            <span className="mt-1 text-[10px] font-normal">{t('auth.installCreateIcon')}</span>
          </span>
        </button>
      </div>

      {iosGuideModal}
    </>
  );
};

export default InstallPWA;
