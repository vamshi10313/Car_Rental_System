import React, { useState, useEffect } from 'react';
import { Zap, Loader2 } from 'lucide-react';

export const ServerStatusBanner = () => {
  const [isWakingUp, setIsWakingUp] = useState(false);

  useEffect(() => {
    const handleColdStart = (e) => {
      setIsWakingUp(Boolean(e.detail?.active));
    };

    window.addEventListener('server-cold-start', handleColdStart);
    return () => window.removeEventListener('server-cold-start', handleColdStart);
  }, []);

  if (!isWakingUp) return null;

  return (
    <div className="fixed top-16 left-0 right-0 z-50 px-4 py-2 bg-gradient-to-r from-amber-600/95 via-sky-600/95 to-indigo-600/95 text-white text-xs font-semibold shadow-xl backdrop-blur-md border-b border-white/20 animate-in slide-in-from-top duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 text-center">
        <Loader2 className="w-4 h-4 animate-spin text-amber-200 flex-shrink-0" />
        <span>
          <strong>Waking up free cloud backend...</strong> (Render free tier sleeps after inactivity; initial start takes ~30–50s). Thank you for your patience!
        </span>
      </div>
    </div>
  );
};
