import * as React from 'react';
import gsap from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { frameUrls } from 'virtual:frames-manifest';

gsap.registerPlugin(ScrollToPlugin);

export const ZOOM_FACTOR = 1.15;
const PARALLAX_SCALE = 1.05;
const PARALLAX_MAX_OFFSET = 26;

export interface ScrollytellingCanvasProps {
  onProgressChange?: (fraction: number, frameIndex: number, totalFrames: number) => void;
  onReady?: () => void;
}

export function smoothScrollTo(targetY: number, duration = 1.4) {
  gsap.to(window, {
    duration,
    scrollTo: { y: targetY, autoKill: true },
    ease: 'power3.inOut',
  });
}

export function ScrollytellingCanvas({
  onProgressChange,
  onReady,
}: ScrollytellingCanvasProps) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const imagesRef = React.useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = React.useRef<number>(0);
  const rafIdRef = React.useRef<number | null>(null);
  const onProgressRef = React.useRef(onProgressChange);
  const onReadyRef = React.useRef(onReady);

  const [loadedCount, setLoadedCount] = React.useState(0);
  const [isLoaded, setIsLoaded] = React.useState(frameUrls.length === 0);
  const [overlayVisible, setOverlayVisible] = React.useState(frameUrls.length > 0);

  onProgressRef.current = onProgressChange;
  onReadyRef.current = onReady;

  const totalFrames = frameUrls.length;
  const loadPercentage =
    totalFrames > 0 ? Math.min(100, Math.round((loadedCount / totalFrames) * 100)) : 100;

  const findNearestLoadedImage = React.useCallback((index: number): HTMLImageElement | null => {
    const images = imagesRef.current;
    const direct = images[index];
    if (direct && direct.complete && direct.naturalWidth > 0) {
      return direct;
    }
    for (let offset = 1; offset < images.length; offset++) {
      const prev = images[index - offset];
      if (prev && prev.complete && prev.naturalWidth > 0) {
        return prev;
      }
      const next = images[index + offset];
      if (next && next.complete && next.naturalWidth > 0) {
        return next;
      }
    }
    return null;
  }, []);

  const drawFrame = React.useCallback(
    (index: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = window.innerWidth;
      const height = window.innerHeight;
      if (width <= 0 || height <= 0) return;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      const clampedIndex = Math.max(0, Math.min(totalFrames - 1, index));
      const img = findNearestLoadedImage(clampedIndex);
      if (!img) return;

      const imgWidth = img.naturalWidth || img.width;
      const imgHeight = img.naturalHeight || img.height;
      if (imgWidth <= 0 || imgHeight <= 0) return;

      const canvasAspect = width / height;
      const imgAspect = imgWidth / imgHeight;

      let drawWidth: number;
      let drawHeight: number;

      if (canvasAspect > imgAspect) {
        drawWidth = width * ZOOM_FACTOR;
        drawHeight = drawWidth / imgAspect;
      } else {
        drawHeight = height * ZOOM_FACTOR;
        drawWidth = drawHeight * imgAspect;
      }

      const offsetX = (width - drawWidth) / 2;
      const offsetY = (height - drawHeight) / 2;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    },
    [findNearestLoadedImage, totalFrames],
  );

  const resizeCanvas = React.useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawFrame(currentFrameRef.current);
  }, [drawFrame]);

  // Preload all frame images into memory before rendering starts
  React.useEffect(() => {
    if (totalFrames === 0) {
      setIsLoaded(true);
      setOverlayVisible(false);
      onReadyRef.current?.();
      return;
    }

    let cancelled = false;
    let completed = 0;
    const buffer: (HTMLImageElement | null)[] = new Array(totalFrames).fill(null);
    imagesRef.current = buffer;

    const handleSettled = () => {
      if (cancelled) return;
      completed += 1;
      setLoadedCount(completed);

      if (completed === totalFrames) {
        setIsLoaded(true);
        resizeCanvas();
        drawFrame(currentFrameRef.current);
        onReadyRef.current?.();
      }
    };

    frameUrls.forEach((url, idx) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        buffer[idx] = img;
        handleSettled();
      };
      img.onerror = () => {
        buffer[idx] = null;
        handleSettled();
      };
      img.src = url;
    });

    return () => {
      cancelled = true;
    };
  }, [drawFrame, resizeCanvas, totalFrames]);

  // Fade out loading screen once preloading finishes
  React.useEffect(() => {
    if (!isLoaded) return;
    const timeout = window.setTimeout(() => {
      setOverlayVisible(false);
    }, 650);
    return () => window.clearTimeout(timeout);
  }, [isLoaded]);

  // Handle dynamic window resizing & scroll-to-frame mapping via requestAnimationFrame
  React.useEffect(() => {
    resizeCanvas();

    const syncFrameToScroll = () => {
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const scrollFraction =
        maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

      const targetFrame =
        totalFrames > 1
          ? Math.min(totalFrames - 1, Math.max(0, Math.round(scrollFraction * (totalFrames - 1))))
          : 0;

      if (targetFrame !== currentFrameRef.current) {
        currentFrameRef.current = targetFrame;
        drawFrame(targetFrame);
      }
      onProgressRef.current?.(scrollFraction, targetFrame, totalFrames);
    };

    const handleScroll = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = null;
        syncFrameToScroll();
      });
    };

    const handleResize = () => {
      resizeCanvas();
      syncFrameToScroll();
    };

    syncFrameToScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [drawFrame, resizeCanvas, totalFrames]);

  // Interactive mouse parallax using GSAP with 1.05 scale to keep edges hidden
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    gsap.set(canvas, {
      x: 0,
      y: 0,
      transformOrigin: 'center center',
      force3D: true,
    });

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      const normX = event.clientX / window.innerWidth - 0.5;
      const normY = event.clientY / window.innerHeight - 0.5;

      gsap.to(canvas, {
        x: -normX * PARALLAX_MAX_OFFSET * 2,
        y: -normY * PARALLAX_MAX_OFFSET * 2,
        duration: 0.65,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(canvas, {
        x: 0,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      gsap.killTweensOf(canvas);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 z-0 overflow-hidden bg-black pointer-events-none">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ scale: String(PARALLAX_SCALE) }}
          className="fixed inset-0 w-full h-full will-change-transform pointer-events-none brightness-[1.01] contrast-[1.05] saturate-[1.06]"
        />
        {/* Subtle cinematic vignette for foreground legibility */}
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.06)_0%,rgba(0,0,0,0.24)_75%,rgba(0,0,0,0.45)_100%)]"
        />
      </div>

      {overlayVisible && (
        <div
          role="status"
          aria-live="polite"
          aria-label={`Loading cinematic sequence, ${loadPercentage}%`}
          className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center px-6 transition-opacity duration-700 ${
            isLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <p
            className="text-3xl sm:text-4xl tracking-tight text-foreground mb-8"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Velorah<sup className="text-xs">®</sup>
          </p>

          <div className="w-64 sm:w-80 flex flex-col gap-3">
            <div className="flex items-baseline justify-between text-xs uppercase tracking-[0.22em] text-muted-foreground">
              <span>Loading Frames</span>
              <span className="tabular-nums text-foreground font-medium">
                {loadPercentage}%
              </span>
            </div>

            <div className="h-[2px] w-full bg-white/15 overflow-hidden rounded-full">
              <div
                className="h-full bg-white transition-[width] duration-150 ease-out"
                style={{ width: `${loadPercentage}%` }}
              />
            </div>

            <p className="text-[11px] tabular-nums text-muted-foreground/70 text-center pt-1">
              {loadedCount} / {totalFrames} frames buffered
            </p>
          </div>
        </div>
      )}
    </>
  );
}
