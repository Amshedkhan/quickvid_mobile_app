import { z } from 'zod';

export const youtubeUrlSchema = z.string().refine(
  (url) => {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace('www.', '');
      return (
        host === 'youtube.com' ||
        host === 'youtu.be' ||
        host === 'm.youtube.com' ||
        host === 'music.youtube.com'
      );
    } catch {
      return false;
    }
  },
  { message: 'Please enter a valid YouTube URL' }
);

export const videoUrlSchema = z.string().url({ message: 'Please enter a valid URL' }).refine(
  (url) => {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace('www.', '');
      const supportedHosts = [
        'youtube.com',
        'youtu.be',
        'm.youtube.com',
        'music.youtube.com',
      ];
      return supportedHosts.some((h) => host === h || host.endsWith(`.${h}`));
    } catch {
      return false;
    }
  },
  { message: 'Only YouTube URLs are currently supported' }
);

export const urlInputSchema = z.object({
  url: videoUrlSchema,
});

export type UrlInput = z.infer<typeof urlInputSchema>;
