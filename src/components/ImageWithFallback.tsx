import React, { useState, useEffect } from 'react';
import { resolveImageUrl, getCategoryPlaceholderSvg, getResponsiveWebpSources } from '../utils/imageUtils';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  category?: string;
  title?: string;
  fallbackSrc?: string;
  sizes?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt = 'Website Preview',
  category = 'Website',
  title = '',
  className = '',
  fallbackSrc,
  loading = 'lazy',
  decoding = 'async',
  width = 1200,
  height = 896,
  sizes = '(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px',
  ...props
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() => resolveImageUrl(src));
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const nextUrl = resolveImageUrl(src);
    setResolvedSrc(nextUrl);
    setHasError(false);
    setIsLoaded(false);
  }, [src]);

  const handleError = () => {
    setHasError(true);
    const fallback = fallbackSrc || getCategoryPlaceholderSvg(category, title || alt);
    setResolvedSrc(fallback);
  };

  const currentSrc = hasError || !resolvedSrc
    ? (fallbackSrc || getCategoryPlaceholderSvg(category, title || alt))
    : resolvedSrc;

  const webpSources = !hasError ? getResponsiveWebpSources(currentSrc) : null;

  const imgElement = (
    <img
      src={webpSources ? webpSources.defaultSrc : currentSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={handleError}
      onLoad={() => setIsLoaded(true)}
      className={`${className} ${!isLoaded && !hasError ? 'bg-slate-900' : ''}`}
      {...props}
    />
  );

  if (webpSources) {
    return (
      <picture className="block w-full h-full">
        <source type="image/webp" srcSet={webpSources.srcSet} sizes={sizes} />
        {imgElement}
      </picture>
    );
  }

  return imgElement;
};
