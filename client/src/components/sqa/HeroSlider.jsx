'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

export default function HeroSlider({ slides = [], loading = false }) {
  const activeSlides = (slides || []).filter((s) => s && s.is_active !== false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (currentIndex >= activeSlides.length && activeSlides.length > 0) {
      setCurrentIndex(0);
    }
  }, [activeSlides.length, currentIndex]);

  useEffect(() => {
    if (activeSlides.length <= 1 || isPaused) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [activeSlides.length, isPaused]);

  if (loading && activeSlides.length === 0) {
    return (
      <section className="relative w-full h-[420px] sm:h-[480px] lg:h-[540px] bg-slate-900 animate-pulse flex items-center justify-center">
        <div className="text-slate-400 text-sm font-medium">Loading showcase...</div>
      </section>
    );
  }

  if (activeSlides.length === 0) return null;

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const renderActionLink = (text, url, isPrimary) => {
    if (!text || !url) return null;
    const isExternal = /^https?:\/\//i.test(url);
    const baseClass = isPrimary
      ? 'px-6 py-3 rounded-xl bg-brand-teal hover:brightness-110 text-white font-bold text-xs sm:text-sm shadow-lg transition inline-flex items-center gap-2 no-underline'
      : 'px-6 py-3 rounded-xl bg-white/95 hover:bg-white text-slate-900 font-bold text-xs sm:text-sm shadow-md transition inline-flex items-center gap-2 no-underline';

    if (isExternal) {
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={baseClass}>
          <span>{text}</span>
          {isPrimary && <ArrowRight className="w-4 h-4" />}
        </a>
      );
    }

    return (
      <Link href={url} className={baseClass}>
        <span>{text}</span>
        {isPrimary && <ArrowRight className="w-4 h-4" />}
      </Link>
    );
  };

  return (
    <section
      aria-label="Featured Highlights Slider"
      className="relative w-full overflow-hidden bg-slate-950 border-b border-slate-200"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches?.[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || activeSlides.length <= 1) return;
        const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) > 40) {
          if (delta < 0) goToNext();
          else goToPrev();
        }
      }}
    >
      <div className="relative h-[430px] sm:h-[490px] lg:h-[560px] w-full overflow-hidden">
        <div
          className="flex h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {activeSlides.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <div
                key={slide.id || idx}
                aria-hidden={!isActive}
                className="relative w-full h-full shrink-0"
              >
              {/* Background Banner Image */}
              <img
                src={
                  slide.image_url ||
                  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80'
                }
                alt={slide.heading || 'Success Quest Recruitment Banner'}
                loading={idx === 0 ? 'eager' : 'lazy'}
                className="w-full h-full object-cover object-center"
              />

              {/* Gradient Readability Scrim */}
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/35" />

              {/* Slide Content */}
              <div className="absolute inset-0 flex items-center">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 w-full">
                  <div className="max-w-2xl space-y-4 sm:space-y-5">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold uppercase tracking-wider text-teal-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Success Quest Recruitment &amp; Placement Portal</span>
                    </span>

                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif font-black text-white leading-tight drop-shadow-sm mb-0">
                      {slide.heading}
                    </h1>

                    {slide.subheading && (
                      <p className="text-xs sm:text-base text-slate-200 leading-relaxed max-w-xl mb-0">
                        {slide.subheading}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      {renderActionLink(slide.primary_btn_text, slide.primary_btn_url, true)}
                      {renderActionLink(slide.secondary_btn_text, slide.secondary_btn_url, false)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Previous & Next Arrows */}
      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goToPrev}
            aria-label="Previous slide"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-900/60 hover:bg-slate-900/90 text-white border border-white/20 flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next slide"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-900/60 hover:bg-slate-900/90 text-white border border-white/20 flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Pagination Dots */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-slate-950/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
            {activeSlides.map((slide, idx) => (
              <button
                key={slide.id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer border-0 ${
                  idx === currentIndex
                    ? 'w-7 bg-teal-400'
                    : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
