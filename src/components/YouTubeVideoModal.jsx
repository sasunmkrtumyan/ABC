'use client';

import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';

// Click-to-play YouTube video: shows a thumbnail with a play button, and opens the video
// in an almost full-screen overlay. The overlay is portaled to <body> so transformed
// ancestors (RevealSection hover/translate) can't trap the fixed positioning.
export default function YouTubeVideoModal({ videoId, title, playLabel = 'Play video', closeLabel = 'Close' }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [thumb, setThumb] = useState(`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`);

  useEffect(() => setMounted(true), []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${playLabel}: ${title}`}
        className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 shadow-xl"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={title}
          loading="lazy"
          onError={() => setThumb(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent transition group-hover:from-black/60"></span>
        <span className="absolute left-1/2 top-1/2 inline-flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#D90012] text-white shadow-2xl ring-8 ring-white/20 transition group-hover:scale-110 md:h-20 md:w-20">
          <Play className="ml-1 h-7 w-7 fill-current md:h-9 md:w-9" />
        </span>
      </button>

      {open && mounted
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={title}
              onClick={close}
              className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm md:p-6"
            >
              <button
                type="button"
                onClick={close}
                aria-label={closeLabel}
                className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30 md:right-5 md:top-5"
              >
                <X className="h-6 w-6" />
              </button>
              <div
                onClick={(event) => event.stopPropagation()}
                className="aspect-video w-[min(96vw,calc(90vh*16/9))] overflow-hidden rounded-xl bg-black shadow-2xl"
              >
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                  title={title}
                  className="h-full w-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
