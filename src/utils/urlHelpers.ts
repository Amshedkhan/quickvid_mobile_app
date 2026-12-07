export type PlatformId = 'youtube' | 'facebook' | 'instagram' | 'tiktok' | 'unknown';

const PLATFORM_PATTERNS: Array<{ id: PlatformId; patterns: RegExp[] }> = [
  {
    id: 'youtube',
    patterns: [
      /youtube\.com\/watch/i,
      /youtu\.be\//i,
      /youtube\.com\/shorts/i,
      /m\.youtube\.com/i,
      /music\.youtube\.com/i,
    ],
  },
  {
    // Matches facebook.com, www.facebook.com, m.facebook.com, web.facebook.com, fb.watch
    id: 'facebook',
    patterns: [
      /(?:www\.|m\.|web\.)?facebook\.com\/.+/i,
      /fb\.watch\/.+/i,
    ],
  },
  {
    // Matches instagram.com posts, reels, stories, TV, and any other path
    id: 'instagram',
    patterns: [
      /(?:www\.)?instagram\.com\/.+/i,
    ],
  },
  {
    id: 'tiktok',
    patterns: [/(?:www\.|vm\.|vt\.)?tiktok\.com\/.+/i],
  },
];

export function detectPlatform(url: string): PlatformId {
  for (const { id, patterns } of PLATFORM_PATTERNS) {
    if (patterns.some((p) => p.test(url))) return id;
  }
  return 'unknown';
}

export function isYouTubeUrl(url: string): boolean {
  return detectPlatform(url) === 'youtube';
}

export function extractYouTubeVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    // youtu.be/VIDEO_ID
    if (parsed.hostname === 'youtu.be') {
      return parsed.pathname.slice(1) || null;
    }
    // youtube.com/watch?v=VIDEO_ID
    const v = parsed.searchParams.get('v');
    if (v) return v;
    // youtube.com/shorts/VIDEO_ID
    const shortsMatch = parsed.pathname.match(/\/shorts\/([^/?#]+)/);
    if (shortsMatch) return shortsMatch[1];
  } catch {
    // ignore
  }
  return null;
}

export function sanitizeUrl(url: string): string {
  return url.trim().replace(/\s+/g, '');
}
