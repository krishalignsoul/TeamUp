"use client";

import { useEffect, useState } from "react";
import { networkContent } from "@/content/LandingPanel";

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
      {networkContent.offline}
    </div>
  );
}
