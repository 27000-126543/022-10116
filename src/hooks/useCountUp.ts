import { useState, useEffect } from 'react';

export const useCountUp = (
  target: number,
  duration: number = 800,
  startDelay: number = 0
) => {
  const [count, setCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      setIsAnimating(true);
      let startTime: number | null = null;
      const startValue = 0;
      const endValue = target;

      const animate = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        const currentValue = Math.floor(startValue + (endValue - startValue) * easeOutQuart);
        
        setCount(currentValue);

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setCount(endValue);
          setIsAnimating(false);
        }
      };

      requestAnimationFrame(animate);
    }, startDelay);

    return () => clearTimeout(startTimer);
  }, [target, duration, startDelay]);

  return { count, isAnimating };
};
