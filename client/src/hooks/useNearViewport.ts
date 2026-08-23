import { type RefObject, useEffect, useState } from "react";

/** Mount expensive visuals only when their container is close to the viewport. */
export function useNearViewport<T extends Element>(
  ref: RefObject<T | null>,
  rootMargin = "500px 0px",
) {
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (isNear) return;

    const element = ref.current;
    if (!element || !("IntersectionObserver" in window)) {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [isNear, ref, rootMargin]);

  return isNear;
}
