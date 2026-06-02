'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './AppImage.module.css';

interface AppImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    /** Fallback placeholder color when image fails to load */
    errorPlaceholderColor?: string;
    /** Custom error icon component */
    ErrorIcon?: React.ComponentType<{ className?: string }>;
    /** Size of the noise texture (small, medium, large) */
    noiseSize?: 'small' | 'medium' | 'large';
    /** Whether to show a skeleton placeholder before noise */
    showSkeleton?: boolean;
    /** Eager-load + high fetch priority for above-the-fold images */
    priority?: boolean;
}

export function AppImage({
    src,
    alt = '',
    className = '',
    errorPlaceholderColor = '#1a1a1a',
    ErrorIcon,
    noiseSize = 'medium',
    showSkeleton = false,
    priority = false,
    loading,
    onLoad,
    onError,
    style,
    ...props
}: AppImageProps) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [hasError, setHasError] = useState(false);
    const [trackedSrc, setTrackedSrc] = useState(src);
    const imgRef = useRef<HTMLImageElement | null>(null);

    // Reset load state when the source changes (render-time adjustment —
    // the React-recommended alternative to a resetting effect).
    if (src !== trackedSrc) {
        setTrackedSrc(src);
        setIsLoaded(false);
        setHasError(false);
    }

    // Handle images already cached by the browser (no onLoad fires).
    useEffect(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            setIsLoaded(true);
        }
    }, [src]);

    const handleLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        setIsLoaded(true);
        onLoad?.(e);
    };

    const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        setHasError(true);
        onError?.(e);
    };

    return (
        <div className={`${styles.container} ${isLoaded ? styles.imageLoaded : ''} ${hasError ? styles.errorState : ''} ${className}`} style={style}>
            {/* Noise Background (visible while loading) */}
            {!isLoaded && !hasError && (
                <div className={`${styles.noiseBackground} ${styles[`noise-${noiseSize}`]}`} />
            )}

            {/* Black blur placeholder */}
            {!isLoaded && !hasError && (
                <div className={styles.blurPlaceholder} />
            )}

            {/* Skeleton Placeholder */}
            {showSkeleton && !isLoaded && !hasError && (
                <div className={`${styles.skeleton} ${styles[`skeleton-${noiseSize}`]}`} />
            )}

            {/* Error Placeholder */}
            {hasError && (
                <div
                    className={styles.errorPlaceholder}
                    style={{ backgroundColor: errorPlaceholderColor }}
                >
                    {ErrorIcon ? (
                        <ErrorIcon className={styles.errorIcon} />
                    ) : (
                        <svg
                            className={styles.errorIcon}
                            width="48"
                            height="48"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                    )}
                </div>
            )}

            {/* Actual Image with CSS fade-in */}
            <img
                ref={imgRef}
                src={src}
                alt={alt}
                loading={loading ?? (priority ? 'eager' : 'lazy')}
                decoding="async"
                fetchPriority={priority ? 'high' : 'auto'}
                className={`${styles.image} ${isLoaded || hasError ? styles.imageLoaded : ''}`}
                onLoad={handleLoad}
                onError={handleError}
                {...props}
            />
        </div>
    );
}

export default AppImage;
export type { AppImageProps };
