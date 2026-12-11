import { useEffect, useState } from 'react';
import { animate } from 'framer-motion';

export function RollingNumber({ value }) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const controls = animate(displayValue, value, {
      duration: 0.65,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayValue(latest),
    });
    return () => controls.stop();
  }, [value]);

  const formatNumber = (num) => {
    if (value < 10 && value > 0) {
      return num.toFixed(1);
    }
    return Math.round(num).toLocaleString('en-IN');
  };

  return <span>{formatNumber(displayValue)}</span>;
}
