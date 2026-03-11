'use client';

import { PointerEvent, WheelEvent, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ProviderMedia, ProviderMetadata } from '@/lib/types';

interface StreetViewPanelProps {
  media: ProviderMedia[];
  metadata: ProviderMetadata | null;
  movingAllowed: boolean;
  loading: boolean;
  error: string | null;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function StreetViewPanel({
  media,
  metadata,
  movingAllowed,
  loading,
  error
}: StreetViewPanelProps) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const offsetStart = useRef({ x: 0, y: 0 });

  useEffect(() => {
    setIndex(0);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [media]);

  const activeMedia = media[index] ?? media[0] ?? null;

  const nextImage = () => setIndex((value) => (value + 1) % media.length);
  const prevImage = () => setIndex((value) => (value - 1 + media.length) % media.length);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!movingAllowed || zoom <= 1) {
      return;
    }

    setDragging(true);
    dragStart.current = { x: event.clientX, y: event.clientY };
    offsetStart.current = offset;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !movingAllowed) {
      return;
    }

    const deltaX = event.clientX - dragStart.current.x;
    const deltaY = event.clientY - dragStart.current.y;
    setOffset({ x: offsetStart.current.x + deltaX, y: offsetStart.current.y + deltaY });
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.1 : 0.1;
    setZoom((value) => clamp(Number((value + delta).toFixed(2)), 1, 3));

    if (zoom <= 1.1 && event.deltaY > 0) {
      setOffset({ x: 0, y: 0 });
    }
  };

  return (
    <section className="world-card flex min-h-[360px] flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-soft">Image View</p>
          <p className="font-display text-lg font-semibold">{metadata?.title ?? 'Loading...'}</p>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" className="world-button px-3 py-1" onClick={() => setZoom((value) => clamp(value - 0.25, 1, 3))}>
            -
          </button>
          <span className="w-12 text-center text-xs text-soft">{Math.round(zoom * 100)}%</span>
          <button type="button" className="world-button px-3 py-1" onClick={() => setZoom((value) => clamp(value + 0.25, 1, 3))}>
            +
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid flex-1 place-items-center text-soft">Loading local media...</div>
      ) : error ? (
        <div className="grid flex-1 place-items-center px-4 text-center text-red-300">{error}</div>
      ) : activeMedia ? (
        <div className="relative flex-1 bg-black/30">
          <div
            className="relative h-full w-full overflow-hidden"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={onWheel}
            role="presentation"
          >
            <Image
              src={activeMedia.src}
              alt={activeMedia.alt}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="h-full w-full object-cover transition-transform duration-150"
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
                cursor: movingAllowed && zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default'
              }}
            />
          </div>

          {media.length > 1 ? (
            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
              <button type="button" className="world-button" onClick={prevImage}>
                Previous
              </button>
              <span className="rounded-lg bg-black/50 px-3 py-1 text-xs text-soft">
                {index + 1} / {media.length}
              </span>
              <button type="button" className="world-button" onClick={nextImage}>
                Next
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="grid flex-1 place-items-center text-soft">No local images available for this round.</div>
      )}

      {metadata?.description ? (
        <div className="border-t border-white/10 px-4 py-2 text-xs text-soft">{metadata.description}</div>
      ) : null}
    </section>
  );
}
