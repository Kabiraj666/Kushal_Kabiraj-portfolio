import { useEffect } from 'react';

let activeLocks = 0;
let savedBodyOverflow = '';
let savedHtmlOverflow = '';
let savedBodyPaddingRight = '';

function lockPageScroll() {
  if (typeof window === 'undefined') return;
  if (activeLocks === 0) {
    savedBodyOverflow = document.body.style.overflow;
    savedHtmlOverflow = document.documentElement.style.overflow;
    savedBodyPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const lenis = (window as unknown as { lenis?: { stop?: () => void } }).lenis;
    lenis?.stop?.();
  }
  activeLocks += 1;
}

function unlockPageScroll() {
  if (typeof window === 'undefined') return;
  activeLocks = Math.max(0, activeLocks - 1);
  if (activeLocks === 0) {
    document.documentElement.style.overflow = savedHtmlOverflow;
    document.body.style.overflow = savedBodyOverflow;
    document.body.style.paddingRight = savedBodyPaddingRight;

    const lenis = (window as unknown as { lenis?: { start?: () => void } }).lenis;
    lenis?.start?.();
  }
}

/**
 * Locks background page scroll (both native overflow and Lenis) while any modal,
 * drawer, or overlay is open. Uses a reference counter so stacked or chained
 * modals hand off the lock cleanly without premature unlock or stuck state.
 */
export function useScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;
    lockPageScroll();
    return () => {
      unlockPageScroll();
    };
  }, [isLocked]);
}
