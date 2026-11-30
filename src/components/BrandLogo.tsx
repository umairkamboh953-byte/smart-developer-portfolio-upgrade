import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-10 h-10',
  md: 'w-12 h-12 sm:w-14 sm:h-14',
  lg: 'w-20 h-20 sm:w-24 sm:h-24',
  xl: 'w-28 h-28 sm:w-32 sm:h-32',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-xl overflow-hidden bg-black border border-cyan-400/50 shadow-lg shadow-cyan-500/20 shrink-0 relative flex items-center justify-center p-0.5 ${className}`}
    >
      <img
        src="/assets/images/elvora-logo-128.webp"
        srcSet="/assets/images/elvora-logo-128.webp 128w, /assets/images/elvora-logo-256.webp 256w"
        sizes="(max-width: 640px) 48px, 128px"
        alt="Elvora Vision Logo"
        width={128}
        height={134}
        decoding="async"
        className="w-full h-full object-contain object-center select-none pointer-events-none"
      />
    </div>
  );
};
