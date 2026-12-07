import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles } from 'lucide-react';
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
  const [showGreetingBubble, setShowGreetingBubble] = useState(false);

  const robotAvatarUrl = '/assets/images/cute-robot-160.webp';

  useEffect(() => {
    setMounted(true);

    // Show a friendly greeting callout after 2.5 seconds
    const timer = setTimeout(() => {
      setShowGreetingBubble(true);
    }, 2500);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  // Click handler for the Cute Robot floating button (triggers Elvora Vision Botpress Webchat)
  const handleBotClick = () => {
    setShowGreetingBubble(false);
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

  // Do not render floating button if hidden by a modal
  if (hideWhenModalOpen) {
    return null;
  }

  const floatingButton = (
    <div
      id="smart-developer-bot-floating"
      className="fixed bottom-5 left-5 sm:bottom-6 sm:left-6 z-[9990] flex items-center justify-center pointer-events-auto select-none print:hidden"
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '20px',
        zIndex: 9990,
      }}
    >
      {/* Friendly speech bubble callout on initial load */}
      {showGreetingBubble && (
        <div className="absolute left-0 bottom-20 whitespace-nowrap p-3 bg-[#0d1322] border border-cyan-500/40 rounded-2xl shadow-2xl text-xs text-white animate-in fade-in slide-in-from-bottom-2 duration-300 flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <div>
            <div className="font-semibold text-cyan-200">Hi! I&apos;m your AI Assistant</div>
            <div className="text-[11px] text-slate-300">Need help finding a website?</div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowGreetingBubble(false);
            }}
            className="ml-1 text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
            aria-label="Dismiss greeting"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Desktop Quick Tooltip on Hover (Facing inward to the right) */}
      {showTooltip && !showGreetingBubble && (
        <div className="hidden sm:block absolute left-20 bottom-2 whitespace-nowrap px-3 py-1.5 bg-[#0e111d] border border-cyan-500/30 rounded-xl shadow-2xl text-xs text-white animate-in fade-in zoom-in-95 duration-150 pointer-events-none">
          <div className="font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>AI Website Assistant</span>
          </div>
          <div className="text-[10px] text-slate-400">Click to chat & explore websites</div>
        </div>
      )}

      {/* Circular Floating Cute Robot Button */}
      <button
        onClick={handleBotClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#080d1a] hover:scale-108 active:scale-95 transition-all duration-200 cursor-pointer shadow-2xl border-2 border-cyan-400/80 group"
        style={{
          boxShadow: '0 10px 30px -4px rgba(6, 182, 212, 0.5), 0 0 20px 2px rgba(59, 130, 246, 0.4)',
        }}
        aria-label="Open AI Chatbot Assistant"
        title="Chat with AI Assistant"
      >
        {/* Subtle breathing ambient aura */}
        <span className="absolute -inset-1 rounded-full bg-cyan-500/35 blur-sm animate-pulse group-hover:bg-cyan-500/55 transition-all pointer-events-none"></span>

        {/* Circular Floating Cute Robot Button */}
        <img
          src={robotAvatarUrl}
          alt="Elvora Vision AI Assistant"
          width={64}
          height={64}
          decoding="async"
          className="w-full h-full rounded-full object-cover object-top bg-[#050711] relative z-10 select-none pointer-events-none transition-transform duration-200 group-hover:scale-105"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = '/assets/images/cute-robot-fallback-160.webp';
          }}
        />

        {/* Top-Right Glowing Online Indicator */}
        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00ff87] border-2 border-[#08090E] flex items-center justify-center z-20 shadow-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-950 animate-ping"></span>
        </span>
      </button>
    </div>
  );

  if (mounted && typeof document !== 'undefined' && document.body) {
    return createPortal(floatingButton, document.body);
  }

  return floatingButton;
};
