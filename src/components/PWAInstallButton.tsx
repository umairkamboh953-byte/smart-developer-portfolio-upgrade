import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'navbar' | 'drawer';
  onActionComplete?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'navbar',
  onActionComplete,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    await install();
    onActionComplete?.();
  };

  if (isInstallable) {
    if (variant === 'drawer') {
      return (
        <button
          onClick={handleInstallClick}
          className="w-full min-h-[44px] py-2.5 px-3.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-blue-400" />
            <span>Install Elvora Vision App</span>
          </div>
          <span className="text-[11px] text-blue-400 font-semibold">Install →</span>
        </button>
      );
    }

    return (
      <button
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 min-h-[36px] text-xs font-semibold text-blue-300 bg-[#131625] hover:bg-[#1a203b] border border-blue-500/30 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
        title="Install Elvora Vision App"
      >
        <Download className="w-3.5 h-3.5 text-blue-400 shrink-0" />
        <span>Install<span className="hidden 2xl:inline"> App</span></span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === 'drawer' ? (
          <button
            onClick={() => setShowIOSGuide(true)}
            className="w-full min-h-[44px] py-2.5 px-3.5 bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-300 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span>Install App on iOS</span>
            </div>
            <span className="text-[11px] text-blue-400 font-semibold">Guide →</span>
          </button>
        ) : (
          <button
            onClick={() => setShowIOSGuide(true)}
            className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 min-h-[36px] text-xs font-semibold text-blue-300 bg-[#131625] hover:bg-[#1a203b] border border-blue-500/30 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
            title="Install Elvora Vision App"
          >
            <Smartphone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>Install<span className="hidden 2xl:inline"> App</span></span>
          </button>
        )}

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d101b] p-6 shadow-2xl text-left">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-white">Install Elvora Vision</h3>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                  aria-label="Close install instructions"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                1. Tap the <strong className="text-white">Share</strong> button in your Safari toolbar.
                <br />
                2. Scroll down and tap <strong className="text-white">Add to Home Screen</strong>.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
