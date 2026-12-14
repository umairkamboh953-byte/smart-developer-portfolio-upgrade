import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { PublicSettings } from '../types';

interface FloatingChatbotProps {
  settings?: PublicSettings;
  hideWhenModalOpen?: boolean;
}

export const FloatingChatbot: React.FC<FloatingChatbotProps> = ({
  hideWhenModalOpen = false,
}) => {
  const [mounted, setMounted] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);

  const robotAvatarUrl = '/assets/images/cute-robot-160.webp';

  useEffect(() => {
    setMounted(true);

    let scrollTimer: number | undefined;
    const handleScroll = () => {
      setIsScrolling(true);
      if (scrollTimer) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        setIsScrolling(false);
      }, 280);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimer) window.clearTimeout(scrollTimer);
    };
  }, []);

  // Click handler for the Cute Robot floating button (triggers Elvora Vision Botpress Webchat)
  const handleBotClick = () => {
    setShowTooltip(false);
    (window as any).__loadElvoraBotpress?.();

    const openBotpress = (): boolean => {
      const bp = (window as any).botpress;
      if (bp && typeof bp.open === 'function') {
        try {
          bp.open();
          return true;
        } catch (err) {
          console.warn('Botpress open failed:', err);
        }
      }
      return false;
    };

    if (openBotpress()) {
      return;
    }

    // Wait briefly if Botpress script is still initializing asynchronously
    let attempts = 0;
    const poll = window.setInterval(() => {
      attempts += 1;
      if (openBotpress() || attempts >= 20) {
        window.clearInterval(poll);
      }
    }, 150);
  };

  if (hideWhenModalOpen) {
    return null;
  }

  const floatingButton = (
    <div
      id="smart-developer-bot-floating"
      className={`elvora-chatbot-floating flex items-center justify-center pointer-events-auto select-none print:hidden transition-all duration-200 ${
        isScrolling ? 'opacity-70 scale-95 md:opacity-100 md:scale-100' : 'opacity-100 scale-100'
      }`}
    >
      {/* Desktop Quick Tooltip on Hover (Facing inward to the right) */}
      {showTooltip && (
        <div className="hidden md:block absolute left-16 bottom-1.5 whitespace-nowrap px-3.5 py-2 bg-[#111114] border border-white/[0.14] rounded-md shadow-xl text-xs text-[#F4F2ED] pointer-events-none">
          <div className="font-semibold">Studio Assistant</div>
          <div className="text-[11px] text-zinc-400">Ask about code &amp; custom builds</div>
        </div>
      )}

      {/* Compact Studio Assistant Launcher */}
      <button
        type="button"
        onClick={handleBotClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#09090B] hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer border border-[#2563EB]/75 hover:border-[#2563EB] shadow-lg shadow-black/60 group"
        aria-label="Open Studio Assistant Chat"
        title="Chat with Studio Assistant"
      >
        <img
          src={robotAvatarUrl}
          alt="Elvora Vision Studio Assistant"
          width={56}
          height={56}
          decoding="async"
          className="w-full h-full rounded-full object-cover object-top bg-[#09090B] relative z-10 select-none pointer-events-none"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/assets/images/cute-robot-fallback-160.webp';
          }}
        />
      </button>
    </div>
  );

  if (mounted && typeof document !== 'undefined' && document.body) {
    return createPortal(floatingButton, document.body);
  }

  return floatingButton;
};
