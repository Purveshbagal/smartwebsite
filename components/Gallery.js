'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from './Icons';

export default function Gallery({ images, alt }) {
  const [index, setIndex] = useState(null);
  const close = () => setIndex(null);
  const move = useCallback((d) => setIndex((i) => (i + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIndex(null);
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [index, move]);

  return (
    <>
      <div className="gallery">
        {images.map((src, i) => (
          <button key={src} onClick={() => setIndex(i)} aria-label={`Open photo ${i + 1}`}>
            <img src={src} alt={`${alt} - original photo ${i + 1}`} loading="lazy" />
          </button>
        ))}
      </div>

      {index !== null && (
        <div className="lightbox" onClick={close}>
          <button className="lb-btn lb-close" onClick={close} aria-label="Close">
            <X />
          </button>
          {images.length > 1 && (
            <>
              <button className="lb-btn lb-prev" onClick={(e) => (e.stopPropagation(), move(-1))} aria-label="Previous">
                <ChevronLeft />
              </button>
              <button className="lb-btn lb-next" onClick={(e) => (e.stopPropagation(), move(1))} aria-label="Next">
                <ChevronRight />
              </button>
            </>
          )}
          <img src={images[index]} alt={alt} onClick={(e) => e.stopPropagation()} />
          <span className="lb-count">
            {index + 1} / {images.length}
          </span>
        </div>
      )}
    </>
  );
}
