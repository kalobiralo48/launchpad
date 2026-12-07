/**
 * Calculates estimated reading time in minutes based on 200 words per minute.
 */
export function calculateReadingTime(content: string): number {
  if (!content) return 1;

  // Strip HTML tags if HTML is passed
  const plainText = content.replace(/<[^>]*>/g, " ").trim();
  const words = plainText.split(/\s+/).filter((word) => word.length > 0);
  const minutes = Math.ceil(words.length / 200);

  return Math.max(1, minutes);
}
