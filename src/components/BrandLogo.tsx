import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9 sm:w-10 sm:h-10',
  lg: 'w-16 h-16 sm:w-20 sm:h-20',
  xl: 'w-24 h-24 sm:w-28 sm:h-28',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-lg overflow-hidden bg-[#09090B] border border-white/[0.16] shrink-0 relative flex items-center justify-center p-0.5 ${className}`}
    >
      <img
        src="/assets/images/elvora-logo-128.webp"
        srcSet="/assets/images/elvora-logo-128.webp 128w, /assets/images/elvora-logo-256.webp 256w"
        sizes="(max-width: 640px) 40px, 96px"
        alt="Elvora Vision Logo"
        width={128}
        height={134}
        decoding="async"
        className="w-full h-full object-contain object-center select-none pointer-events-none"
      />
    </div>
  );
};
