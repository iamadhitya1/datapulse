import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/clerk-react';

export function usePro() {
  const { user, isLoaded } = useUser();
  const [isPro,   setIsPro]   = useState(false);
  const [loading, setLoading] = useState(true);

  const uid = user?.id;

  useEffect(() => {
    if (!isLoaded) return;
    if (!uid) { setIsPro(false); setLoading(false); return; }

    const subId = localStorage.getItem(`dp_sub_${uid}`);
    if (!subId) { setIsPro(false); setLoading(false); return; }

    fetch('/api/verify-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscriptionId: subId }),
    })
      .then(r => r.json())
      .then(d => {
        setIsPro(!!d.active);
        if (!d.active) localStorage.removeItem(`dp_sub_${uid}`);
      })
      .catch(() => setIsPro(false))
      .finally(() => setLoading(false));
  }, [uid, isLoaded]);

  const activatePro = useCallback((subscriptionId) => {
    if (!uid) return;
    localStorage.setItem(`dp_sub_${uid}`, subscriptionId);
    setIsPro(true);
  }, [uid]);

  const getSubscriptionId = useCallback(() => {
    if (!uid) return null;
    return localStorage.getItem(`dp_sub_${uid}`);
  }, [uid]);

  return { isPro, loading, activatePro, getSubscriptionId };
}
