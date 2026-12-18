import { useCallback, useEffect, useRef } from "react";

export function useCardTilt({ maxTilt = 8, lift = -6, onMove = null, onReset = null } = {}) {
  const cardRef = useRef(null);
  const frameRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });

  const resetTilt = useCallback(() => {
    const card = cardRef.current;
    if (frameRef.current) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
    if (!card) return;
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
    card.style.removeProperty("--ncs-card-lift");
    card.classList.remove("is-pointer-tilting");
    if (typeof onReset === "function") onReset(card);
  }, [onReset]);

  const handlePointerMove = useCallback(
    (event) => {
      const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (event.pointerType === "touch" || reducedMotion || !finePointer) {
        resetTilt();
        return;
      }

      pointerRef.current = { x: event.clientX, y: event.clientY };
      if (frameRef.current) return;

      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = 0;
        const card = cardRef.current;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) {
          resetTilt();
          return;
        }

        const localX = pointerRef.current.x - rect.left;
        const localY = pointerRef.current.y - rect.top;
        const xRatio = Math.max(-1, Math.min(1, (localX - rect.width / 2) / (rect.width / 2)));
        const yRatio = Math.max(-1, Math.min(1, (localY - rect.height / 2) / (rect.height / 2)));

        card.style.setProperty("--rx", `${(-yRatio * maxTilt).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(xRatio * maxTilt).toFixed(2)}deg`);
        card.style.setProperty("--ncs-card-lift", `${lift}px`);
        card.classList.add("is-pointer-tilting");

        if (typeof onMove === "function") {
          onMove(card, { rect, localX, localY, xRatio, yRatio });
        }
      });
    },
    [lift, maxTilt, onMove, resetTilt]
  );

  useEffect(() => resetTilt, [resetTilt]);

  return {
    cardRef,
    tiltHandlers: {
      onPointerMove: handlePointerMove,
      onPointerLeave: resetTilt,
      onPointerCancel: resetTilt,
      onLostPointerCapture: resetTilt
    }
  };
}
