export interface SearchableItem {
  id: string;
  title: string;
  subtitle: string;
  group: 'Pages' | 'Projects' | 'Certificates' | 'Devlog' | 'Actions';
  icon: string;
  keywords: string;
}

/**
 * Filters global command palette items by free-text query across title, subtitle, group, and keywords.
 */
export function searchGlobalItems<T extends SearchableItem>(
  items: T[],
  query: string,
  maxItems = 24,
): T[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return items.slice(0, maxItems);
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  return items
    .filter((item) => {
      const hay = `${item.title} ${item.subtitle} ${item.group} ${item.keywords}`.toLowerCase();
      return tokens.every((token) => hay.includes(token));
    })
    .slice(0, maxItems);
}
