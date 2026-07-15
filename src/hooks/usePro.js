import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/clerk-react';

const BUNDLE_CACHE_KEY = 'rwl_pro';
const BUNDLE_CACHE_TTL = 5 * 60 * 1000;

function getBundleCached(email) {
  try {
    const d = JSON.parse(sessionStorage.getItem(BUNDLE_CACHE_KEY));
    if (d?.email === email && Date.now() - d.ts < BUNDLE_CACHE_TTL) return d;
  } catch {}
  return null;
}

function setBundleCached(email, isPro) {
  sessionStorage.setItem(BUNDLE_CACHE_KEY, JSON.stringify({ email, isPro, ts: Date.now() }));
}

export function usePro() {
  const { user, isLoaded } = useUser();
  const [isPro,   setIsPro]   = useState(false);
  const [loading, setLoading] = useState(true);

  const uid   = user?.id;
  const email = user?.primaryEmailAddress?.emailAddress;

  useEffect(() => {
    if (!isLoaded) return;
    if (!uid) { setIsPro(false); setLoading(false); return; }

    async function check() {
      // 1 — individual app subscription
      const subId = localStorage.getItem(`dp_sub_${uid}`);
      if (subId) {
        try {
          const r = await fetch('/api/verify-subscription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscriptionId: subId }),
          });
          const d = await r.json();
          if (d.active) { setIsPro(true); setLoading(false); return; }
          else localStorage.removeItem(`dp_sub_${uid}`);
        } catch {}
      }

      // 2 — Rewrite Labs bundle
      if (!email) { setIsPro(false); setLoading(false); return; }
      const cached = getBundleCached(email);
      if (cached) { setIsPro(cached.isPro); setLoading(false); return; }

      try {
        const r = await fetch(`https://rewritelabs.vercel.app/api/check-sub?email=${encodeURIComponent(email)}`);
        const d = await r.json();
        setIsPro(!!d.isPro);
        setBundleCached(email, !!d.isPro);
      } catch {
        setIsPro(false);
      }
      setLoading(false);
    }

    check();
  }, [uid, email, isLoaded]);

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
