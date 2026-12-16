// Standalone fallback implementations for Base44 server functions when deployed as a Vite SPA on Vercel.
// SharePreviewModal catches createShortShareLink rejections and automatically uses the full studio.twentyninecake.com ?d= share URL.
export async function createShortShareLink() {
  throw new Error('Short share link service is not configured on static deployment');
}

export async function getSharedDesignParam() {
  return { d: null };
}

export async function backupDesignToDrive() {
  return { ok: false, skipped: true };
}
