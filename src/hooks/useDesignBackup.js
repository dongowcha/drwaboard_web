import { useCallback, useRef } from 'react';
import { backupDesignToDrive } from '@/lib/server-fns';
import { buildShareDesignUrl } from '@/utils/shareHelpers.js';

function getDeviceType() {
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua)) return 'Tablet';
  if (/Mobi|iPhone|iPod|Android/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

// Saves the full design + language (and uploaded photos) to Google Drive.
// Skips repeat saves of an unchanged design for the same action. Never throws.
export default function useDesignBackup() {
  const lastKeyRef = useRef('');

  return useCallback((trigger, state, lang, summary) => {
    const { topImage, revealImage, ...design } = state;
    const key = `${trigger}|${lang}|${JSON.stringify(design)}|${topImage?.length || 0}|${revealImage?.length || 0}`;
    if (key === lastKeyRef.current) return Promise.resolve();
    lastKeyRef.current = key;

    const payload = JSON.stringify({
      trigger,
      lang,
      savedAt: new Date().toISOString(),
      reopenUrl: buildShareDesignUrl(state, lang),
      summary,
      design,
    });

    return backupDesignToDrive({
      data: {
        device: getDeviceType(),
        design: payload,
        topImage: topImage || undefined,
        revealImage: revealImage || undefined,
      },
    }).catch(() => {
      lastKeyRef.current = '';
    });
  }, []);
}