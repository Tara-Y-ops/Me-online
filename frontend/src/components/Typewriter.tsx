// Shows text one character at a time, like it is being written (PRD v2
// FR-3.3). With the device's reduced-motion setting on, it shows all of it
// at once.

import { useEffect, useState } from 'react';

const MS_PER_CHARACTER = 45;

export function Typewriter({ text }: { text: string }) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const [shown, setShown] = useState(reduceMotion ? text.length : 0);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    setShown(0);
    const timer = setInterval(() => {
      setShown((count) => {
        if (count >= text.length) {
          clearInterval(timer);
          return count;
        }
        return count + 1;
      });
    }, MS_PER_CHARACTER);
    return () => clearInterval(timer);
  }, [text, reduceMotion]);

  // The full text is read out once by screen readers; the typing is visual only.
  return (
    <span aria-label={text}>
      <span aria-hidden="true">{text.slice(0, shown)}</span>
    </span>
  );
}
