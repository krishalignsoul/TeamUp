"use client";

import { useEffect, useState } from "react";

export function NoInternetBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const updateStatus = () => setIsOffline(!navigator.onLine);
    updateStatus();
    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="bg-amber-500 px-4 py-2 text-center text-xs font-semibold text-[#0b1f14]"
    >
      You appear to be offline. Some features may be unavailable until your connection returns.
    </div>
  );
}
