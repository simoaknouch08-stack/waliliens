/**
 * WALILIENS — desktop cinematic background video with a mobile-first poster.
 * The video element is never mounted below 768px, so phones do not download it.
 */
import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/useMobile";

interface VideoBackgroundProps {
  webm?: string;
  mp4?: string;
  poster?: string;
  overlayOpacity?: number;
  className?: string;
  lazy?: boolean;
}

export default function VideoBackground({
  webm,
  mp4,
  poster,
  overlayOpacity = 0.55,
  className = "",
  lazy = true,
}: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const isMobile = useIsMobile();
  const [reduced] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const showVideo = !isMobile && !reduced && !failed;

  useEffect(() => {
    if (!showVideo || !lazy) return;
    const element = containerRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const video = videoRef.current;
        if (video) {
          video.play().catch(() => {});
        }
        observer.disconnect();
      },
      { threshold: 0.1 },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [lazy, showVideo]);

  return (
    <div ref={containerRef} className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {showVideo && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay={lazy ? undefined : true}
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          onCanPlay={() => setReady(true)}
          onPlaying={() => setReady(true)}
          onError={() => setFailed(true)}
          style={{ opacity: ready ? 1 : 0, transition: "opacity 1.6s ease" }}>
          {webm && <source src={webm} type="video/webm" />}
          {mp4 && <source src={mp4} type="video/mp4" />}
        </video>
      )}
      {overlayOpacity > 0 && (
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#02060A]/70 via-[#02060A]/30 to-[#02060A]/85"
          style={{ opacity: overlayOpacity }}
        />
      )}
    </div>
  );
}
