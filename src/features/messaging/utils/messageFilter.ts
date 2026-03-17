export type FilterResult = {
  filtered: string;
  wasFiltered: boolean;
  removedTypes: string[];
};

const PATTERNS: Array<{ type: string; regex: RegExp }> = [
  { type: "phone", regex: /(\+91|0)?[6-9]\d{9}/g },
  { type: "phone", regex: /\+\d{1,3}[\s-]?\d{6,14}/g },
  { type: "email", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g },
  { type: "whatsapp", regex: /whatsapp|wa\.me|wa number/gi },
  { type: "url", regex: /https?:\/\/\S+|www\.\S+/gi },
  { type: "upi", regex: /[a-zA-Z0-9._-]+@[a-zA-Z]{3,}/g },
];

const REPLACEMENT = "⚠️ [Contact removed]";

export function filterMessageContent(content: string): FilterResult {
  const removed = new Set<string>();
  let filtered = content;

  for (const { type, regex } of PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(filtered)) {
      removed.add(type);
      filtered = filtered.replace(regex, REPLACEMENT);
    }
  }

  return {
    filtered,
    wasFiltered: removed.size > 0,
    removedTypes: Array.from(removed),
  };
}
