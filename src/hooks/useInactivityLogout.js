import { useEffect, useRef } from "react";

export default function useInactivityLogout({
  isActive,
  hours = 10,
  onLogout,
}) {
  const timerRef = useRef(null);
  const lastActivityRef = useRef(Date.now());
  const timeoutMs = hours * 60 * 60 * 1000;

  useEffect(() => {
    if (!isActive) return undefined;

    function clearExisting() {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    }

    function scheduleLogoutCheck() {
      clearExisting();

      timerRef.current = setTimeout(async () => {
        const inactiveFor = Date.now() - lastActivityRef.current;

        if (inactiveFor >= timeoutMs) {
          alert(`Automatically logged out after ${hours} hours of inactivity.`);

          if (typeof onLogout === "function") {
            await onLogout();
          }
        } else {
          scheduleLogoutCheck();
        }
      }, timeoutMs);
    }

    function updateActivity() {
      lastActivityRef.current = Date.now();
      scheduleLogoutCheck();
    }

    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    events.forEach((name) => window.addEventListener(name, updateActivity));
    scheduleLogoutCheck();

    return () => {
      clearExisting();
      events.forEach((name) =>
        window.removeEventListener(name, updateActivity)
      );
    };
  }, [isActive, hours, onLogout, timeoutMs]);
}