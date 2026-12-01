import { useEffect, useState } from 'react';

export function usePreference(key, fallback) {
  const [value, setValue] = useState(fallback);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) setValue(stored);
    } catch { /* Browsing with storage disabled still supports session controls. */ }
  }, [key]);
  function save(next) {
    setValue(next);
    try { localStorage.setItem(key, next); } catch { /* Keep the in-memory choice. */ }
  }
  return [value, save];
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}
