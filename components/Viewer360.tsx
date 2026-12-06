'use client';

import Image from 'next/image';
import { useCallback, useId, useRef, useState } from 'react';

export type Viewer360Labels = {
  /** Describes the whole control to screen readers. */
  viewerLabel: string;
  /** Short visible hint, e.g. "Drag to rotate". */
  hint: string;
  /** Accessible name for the rotation slider. */
  sliderLabel: string;
};

/**
 * Drag/swipe-through 360° product viewer.
 *
 * Frames live at /products/<slug>/360/01.webp … 36.webp (1-indexed, zero
 * padded to two digits). If `frames` is 0 the component renders
 * `fallback` instead, so a product without a sequence still shows something.
 *
 * Accessibility: the frame strip is operable with the left/right arrow keys
 * when focused, and a real <input type="range"> mirrors the same state so
 * keyboard and screen-reader users are not dependent on the drag gesture.
 * Nothing animates on its own, so there is no motion to suppress for
 * prefers-reduced-motion.
 */
export function Viewer360({
  slug,
  frames,
  alt,
  labels,
  fallback,
}: {
  slug: string;
  frames: number;
  alt: string;
  labels: Viewer360Labels;
  fallback: React.ReactNode;
}) {
  const [frame, setFrame] = useState(0);
  const dragState = useRef<{ startX: number; startFrame: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sliderId = useId();

  const step = useCallback(
    (delta: number) => {
      setFrame((current) => (current + delta + frames) % frames);
    },
    [frames],
  );

  if (frames <= 0) {
    return <>{fallback}</>;
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    dragState.current = { startX: event.clientX, startFrame: frame };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragState.current;
    if (!drag) return;
    const width = containerRef.current?.clientWidth ?? 1;
    // One full drag across the element steps through the whole sequence.
    const travelled = ((event.clientX - drag.startX) / width) * frames;
    const next = Math.round(drag.startFrame + travelled);
    setFrame(((next % frames) + frames) % frames);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    dragState.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  }

  return (
    <div>
      <div
        ref={containerRef}
        role="group"
        aria-label={labels.viewerLabel}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="relative aspect-square w-full touch-none select-none overflow-hidden rounded-card border border-line bg-sand"
      >
        {/*
          Every frame is rendered once and hidden with CSS so the browser
          preloads the sequence and dragging does not flicker.
        */}
        {Array.from({ length: frames }, (_, index) => {
          const src = `/products/${slug}/360/${String(index + 1).padStart(2, '0')}.webp`;
          const isCurrent = index === frame;
          return (
            <Image
              key={src}
              src={src}
              alt={isCurrent ? alt : ''}
              aria-hidden={!isCurrent}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              priority={index === 0}
              className={`object-contain ${isCurrent ? 'opacity-100' : 'opacity-0'}`}
            />
          );
        })}

        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-control bg-surface/90 px-3 py-1 text-xs font-medium text-muted">
          {labels.hint}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <label htmlFor={sliderId} className="sr-only">
          {labels.sliderLabel}
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={frames - 1}
          step={1}
          value={frame}
          onChange={(event) => setFrame(Number(event.target.value))}
          className="h-11 w-full accent-primary"
        />
        <span aria-hidden className="shrink-0 text-xs text-muted">
          {frame + 1}/{frames}
        </span>
      </div>
      <p aria-live="polite" className="sr-only">
        {`${frame + 1} / ${frames}`}
      </p>
    </div>
  );
}
