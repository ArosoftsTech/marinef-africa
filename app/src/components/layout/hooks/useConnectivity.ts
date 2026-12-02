import { useState, useEffect } from 'react';

export function useConnectivity(): {
  isOnline: boolean;
  showConnectionToast: boolean;
} {
  const [isOnline, setIsOnline] = useState(true);
  const [showConnectionToast, setShowConnectionToast] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);

      const handleOnline = () => {
        setIsOnline(true);
        setShowConnectionToast(true);
        setTimeout(() => setShowConnectionToast(false), 4000);
      };

      const handleOffline = () => {
        setIsOnline(false);
        setShowConnectionToast(true);
      };

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  return { isOnline, showConnectionToast };
}
