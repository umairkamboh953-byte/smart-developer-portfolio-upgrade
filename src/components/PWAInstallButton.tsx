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
          type="button"
          onClick={handleInstallClick}
          className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#2563EB]/15 hover:bg-[#2563EB]/25 border border-[#2563EB]/40 text-[#F4F2ED] rounded-md text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-[#2563EB]" />
            <span>Install Elvora Vision App</span>
          </div>
          <span className="text-[11px] text-[#60A5FA] font-semibold">Install &rarr;</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#F4F2ED] bg-[#111114] hover:bg-[#17171B] border border-[#2563EB]/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        title="Install Elvora Vision App"
      >
        <Download className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
        <span>Install<span className="hidden 2xl:inline"> App</span></span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === 'drawer' ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="w-full min-h-[44px] py-2.5 px-3.5 bg-[#2563EB]/15 hover:bg-[#2563EB]/25 border border-[#2563EB]/40 text-[#F4F2ED] rounded-md text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#2563EB]" />
              <span>Install App on iOS</span>
            </div>
            <span className="text-[11px] text-[#60A5FA] font-semibold">Guide &rarr;</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#F4F2ED] bg-[#111114] hover:bg-[#17171B] border border-[#2563EB]/40 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Install Elvora Vision App"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span>Install<span className="hidden 2xl:inline"> App</span></span>
          </button>
        )}

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-lg border border-white/[0.12] bg-[#111114] p-6 shadow-2xl text-left">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-[#F4F2ED]">Install Elvora Vision</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-400 hover:text-white rounded-md cursor-pointer"
                  aria-label="Close install instructions"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                1. Tap the <strong className="text-[#F4F2ED]">Share</strong> button in your Safari toolbar.
                <br />
                2. Scroll down and tap <strong className="text-[#F4F2ED]">Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[42px] rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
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
