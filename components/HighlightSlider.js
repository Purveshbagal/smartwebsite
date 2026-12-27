'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ImageIcon, Sparkles, SpecIcon } from './Icons';

const AUTO_MS = 4000;

// Poster-style banner of highlighted products. Auto-slides when there is more than one.
export default function HighlightSlider({ items }) {
  const track = useRef(null);
  const current = useRef(0);
  const paused = useRef(false);
  const [index, setIndex] = useState(0);
  const many = items.length > 1;

  const go = useCallback(
    (n) => {
      const el = track.current;
      if (!el) return;
      const i = (n + items.length) % items.length;
      el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    },
    [items.length]
  );

  useEffect(() => {
    if (!many) return;
    const id = setInterval(() => {
      if (!paused.current && !document.hidden) go(current.current + 1);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [many, go]);

  function onScroll() {
    const el = track.current;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== current.current) {
      current.current = i;
      setIndex(i);
    }
  }

  const pause = () => (paused.current = true);
  const resume = () => setTimeout(() => (paused.current = false), 2500);

  return (
    <div className="hl-wrap" onMouseEnter={pause} onMouseLeave={resume} onTouchStart={pause} onTouchEnd={resume}>
      <div className="hl-track" ref={track} onScroll={onScroll}>
        {items.map((p, i) => (
          <Link key={p.slug} href={`/products/${p.slug}`} className="hl-slide" aria-label={`${p.name} — view details`}>
            <div className="hl-poster">
              <div className="hl-head">
                <span className="hl-tag">
                  <Sparkles size={13} /> New Best Stock
                </span>
                <span className="hl-cat">{p.cat}</span>
                <h2>{p.name}</h2>
              </div>

              {p.specs.length > 0 && (
                <ul className="hl-specs">
                  {p.specs.map((s) => (
                    <li key={s.label}>
                      <span className="ic"><SpecIcon name={s.icon} size={15} /></span>
                      <span>
                        <small>{s.label}</small>
                        <b>{s.value}</b>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="hl-visual">
                {p.image ? (
                  <img src={p.image} alt={p.name} loading={i === 0 ? 'eager' : 'lazy'} />
                ) : (
                  <ImageIcon size={56} className="muted-icon" />
                )}
                {p.off > 0 && (
                  <span className="hl-off">
                    {p.off}%<small>OFF</small>
                  </span>
                )}
              </div>

              <div className="hl-bottom">
                <div className="hl-price">
                  {p.price ? (
                    <>
                      {p.price}
                      {p.mrp && <del>{p.mrp}</del>}
                    </>
                  ) : (
                    <span className="hl-ask">Call for Best Price</span>
                  )}
                </div>
                <span className="hl-btn">
                  View Details <ArrowRight size={15} />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {many && (
        <>
          <button className="hl-arrow hl-prev" onClick={() => go(index - 1)} aria-label="Previous">
            <ChevronLeft />
          </button>
          <button className="hl-arrow hl-next" onClick={() => go(index + 1)} aria-label="Next">
            <ChevronRight />
          </button>
          <div className="hl-dots">
            {items.map((p, i) => (
              <button key={p.slug} className={i === index ? 'on' : ''} onClick={() => go(i)} aria-label={`Slide ${i + 1}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
