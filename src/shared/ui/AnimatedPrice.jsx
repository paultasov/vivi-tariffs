import { useEffect, useRef, useState } from 'react';
import { rub } from '../lib/format';

export function AnimatedPrice({ value, testId }) {
  const [displayValue, setDisplayValue] = useState(value);
  const currentValue = useRef(value);

  useEffect(() => {
    if (currentValue.current === value) return;
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let frame;
    const finish = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      currentValue.current = value;
      setDisplayValue(value);
    };
    if (preference?.matches || typeof requestAnimationFrame !== 'function') {
      finish();
      return;
    }
    const from = currentValue.current;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / 420);
      currentValue.current = from + (value - from) * (1 - (1 - progress) ** 3);
      setDisplayValue(Math.round(currentValue.current));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const onPreferenceChange = (event) => {
      if (event.matches) finish();
    };
    preference?.addEventListener('change', onPreferenceChange);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      preference?.removeEventListener('change', onPreferenceChange);
    };
  }, [value]);

  return (
    <span className="animated-price">
      <span aria-hidden="true">{rub(displayValue)}</span>
      <span className="sr-only" data-testid={testId}>
        {rub(value)}
      </span>
    </span>
  );
}
