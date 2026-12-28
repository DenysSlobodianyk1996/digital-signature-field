/** The tab an arrow, Home or End key moves to in a tab list (arrows wrap), or `null` for any other key. */
export function tabForKey(key: string, active: number, count: number): number | null {
  if (!count) return null;
  switch (key) {
    case 'ArrowRight':
      return (active + 1) % count;
    case 'ArrowLeft':
      return (active - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
