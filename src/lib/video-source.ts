export type VideoProvider = "upload" | "youtube" | "vimeo";

export function extractYouTubeId(input: string): string {
  const patterns = [
    /youtu\.be\/([a-zA-Z0-9_-]{6,})/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{6,})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{6,})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{6,})/,
  ];
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) return match[1];
  }
  return input.trim();
}

export function extractVimeoId(input: string): string {
  const match = input.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match ? match[1] : input.trim();
}

/**
 * Given a pasted link (YouTube, Vimeo, or a direct video file URL), figures out
 * which provider it belongs to and normalizes the stored value accordingly, so
 * admins don't have to correctly match a dropdown to the link they paste.
 */
export function detectVideoSource(rawInput: string): { provider: VideoProvider; value: string } {
  const input = rawInput.trim();
  if (/youtu\.?be/i.test(input)) {
    return { provider: "youtube", value: extractYouTubeId(input) };
  }
  if (/vimeo\.com/i.test(input)) {
    return { provider: "vimeo", value: extractVimeoId(input) };
  }
  return { provider: "upload", value: input };
}
