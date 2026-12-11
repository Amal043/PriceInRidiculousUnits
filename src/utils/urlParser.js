/**
 * Pure client-side product name extractor for pasted shopping URLs
 * (Amazon, Flipkart, Myntra, Ajio, Nykaa, Meesho, etc.).
 * Performs ZERO network requests (no SSRF risk).
 */
export function extractProductFromUrl(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const isShopping =
      host.includes('amazon.') ||
      host.includes('amzn.') ||
      host.includes('flipkart.') ||
      host.includes('myntra.') ||
      host.includes('ajio.') ||
      host.includes('nykaa.') ||
      host.includes('meesho.');

    if (!isShopping) return null;

    const segments = parsed.pathname
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);

    // Filter out generic route tokens & numeric IDs
    const skip = new Set(['dp', 'gp', 'product', 'p', 'buy', 's', 'itm', 'shoes', 'men', 'women']);
    let bestSlug = '';
    for (const seg of segments) {
      const lower = seg.toLowerCase();
      if (skip.has(lower)) continue;
      if (/^[a-z0-9]{8,12}$/i.test(seg) && !seg.includes('-')) continue; // ASIN / product ID
      if (/^\d+$/.test(seg)) continue;
      if (seg.includes('-') && seg.length > bestSlug.length) {
        bestSlug = seg;
      }
    }

    if (!bestSlug) return 'Mystery Shopping Link';

    const cleaned = decodeURIComponent(bestSlug)
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 48);

    // Title Case
    return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
  } catch {
    return null;
  }
}
