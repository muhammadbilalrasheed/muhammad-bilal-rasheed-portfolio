export interface BlogHeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export type BlogContentBlock =
  | { type: 'heading'; id: string; text: string; level: 2 | 3 }
  | { type: 'paragraph'; text: string }
  | { type: 'unordered-list'; items: string[] }
  | { type: 'ordered-list'; items: string[] }
  | { type: 'quote'; text: string }
  | { type: 'callout'; title: string; text: string }
  | { type: 'code'; language: string; code: string };

/**
 * DOCUMENTED BLOG ARTICLE CONTENT FORMAT (shared by fallback posts, Article reader, and Step 3 Admin editor)
 *
 * Uses clean Markdown-style syntax:
 * - `## Section Heading`          -> H2 with automatic anchor ID
 * - `### Subheading`              -> H3 with automatic anchor ID
 * - Regular lines                 -> Paragraph (supports **bold**, *italic*, `inline code`, [label](url))
 * - `- item` or `* item`          -> Unordered list
 * - `1. item`                     -> Ordered list
 * - `> Quote text`                -> Blockquote
 * - `:::callout Title`            -> Highlighted callout box (closed with `:::`)
 *   `Body text...`
 *   `:::`
 *   (Also supports single-line legacy callouts: `> **Callout — Title:** Body text`)
 * - ```lang                       -> Fenced code block (horizontally scrollable on mobile)
 *   code...
 *   ```
 */
export const BLOG_CONTENT_FORMAT_GUIDE = `## Section Heading
### Subheading
Paragraph with **bold**, *italic*, \`inline code\`, and [links](https://example.com).
- Bullet point
1. Numbered step
> Blockquote
:::callout Key Takeaway
Highlighted callout note for readers.
:::
\`\`\`ts
const example = 'fenced code block';
\`\`\``;

export function slugifyHeading(text: string): string {
  const cleaned = text
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
  return cleaned || 'section';
}

function createUniqueIdFactory() {
  const seen = new Map<string, number>();
  return (text: string): string => {
    const base = slugifyHeading(text);
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

export function parseBlogContent(content: string): BlogContentBlock[] {
  const lines = (content || '').replace(/\r\n/g, '\n').split('\n');
  const blocks: BlogContentBlock[] = [];
  const nextHeadingId = createUniqueIdFactory();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block ```lang
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1;
      }
      blocks.push({
        type: 'code',
        language,
        code: codeLines.join('\n'),
      });
      continue;
    }

    // Fenced callout block :::callout Title ... :::
    if (/^:::callout\b/i.test(trimmed)) {
      const title = trimmed.replace(/^:::callout\b\s*/i, '').trim() || 'Key Note';
      const bodyLines: string[] = [];
      i += 1;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i].trim());
        i += 1;
      }
      if (i < lines.length && lines[i].trim() === ':::') {
        i += 1;
      }
      blocks.push({
        type: 'callout',
        title,
        text: bodyLines.filter(Boolean).join(' '),
      });
      continue;
    }

    // H2 or H3 headings
    if (trimmed.startsWith('### ')) {
      const text = trimmed.slice(4).trim();
      blocks.push({
        type: 'heading',
        level: 3,
        text,
        id: nextHeadingId(text),
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      const text = trimmed.slice(3).trim();
      blocks.push({
        type: 'heading',
        level: 2,
        text,
        id: nextHeadingId(text),
      });
      i += 1;
      continue;
    }

    // Blockquote or > **Callout — Title:** ...
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      const joined = quoteLines.join(' ').trim();
      const legacyCalloutMatch = joined.match(
        /^\*\*Callout\s*[—–:-]?\s*([^:*]+):?\*\*\s*(.+)$/i
      );
      if (legacyCalloutMatch) {
        blocks.push({
          type: 'callout',
          title: legacyCalloutMatch[1].trim(),
          text: legacyCalloutMatch[2].trim(),
        });
      } else {
        blocks.push({
          type: 'quote',
          text: joined,
        });
      }
      continue;
    }

    // Unordered list (- or *)
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'unordered-list', items });
      continue;
    }

    // Ordered list (1. 2. ...)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push({ type: 'ordered-list', items });
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    while (i < lines.length) {
      const curr = lines[i].trim();
      if (
        !curr ||
        curr.startsWith('```') ||
        /^:::callout\b/i.test(curr) ||
        curr.startsWith('## ') ||
        curr.startsWith('### ') ||
        curr.startsWith('>') ||
        /^[-*]\s+/.test(curr) ||
        /^\d+\.\s+/.test(curr)
      ) {
        break;
      }
      paraLines.push(curr);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        text: paraLines.join(' '),
      });
    }
  }

  return blocks;
}

export function extractBlogHeadings(content: string): BlogHeadingItem[] {
  return parseBlogContent(content)
    .filter(
      (block): block is Extract<BlogContentBlock, { type: 'heading' }> =>
        block.type === 'heading'
    )
    .map(({ id, text, level }) => ({ id, text, level }));
}

/**
 * Validate that a URL is safe for an <a> tag href attribute.
 * Requirements:
 * - Only allow http://, https://, mailto:, and internal paths starting with /
 * - In-page anchor links starting with # are also permitted
 * - Explicitly block javascript:, data:, vbscript:, and protocol-relative // URLs
 */
export function isSafeLinkHref(rawUrl: string): boolean {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;

  // Block protocol-relative or backslash-prefixed URLs (e.g. //evil.com, /\evil.com, \\evil.com)
  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('\\/')
  ) {
    return false;
  }

  // Allow safe internal relative paths (e.g. /work, /blog, /blog/slug) and anchor hashes (#section)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  if (trimmed.startsWith('#')) {
    return true;
  }

  // Pre-filter dangerous pseudo-protocols even with whitespace/control characters
  const stripped = trimmed.replace(/[\x00-\x20\s]+/g, '').toLowerCase();
  if (
    stripped.startsWith('javascript:') ||
    stripped.startsWith('data:') ||
    stripped.startsWith('vbscript:') ||
    stripped.startsWith('file:') ||
    stripped.startsWith('blob:')
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.toLowerCase();
    return protocol === 'https:' || protocol === 'http:' || protocol === 'mailto:';
  } catch {
    return false;
  }
}

/**
 * Validate that an image source URL in blog content is safe.
 * Requirements:
 * - Content-embedded images must ONLY allow https:// URLs
 * - Explicitly blocks http://, javascript:, data:, vbscript:, and protocol-relative // URLs
 */
export function isSafeContentImageUrl(rawUrl: string): boolean {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;

  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('\\/')
  ) {
    return false;
  }

  const stripped = trimmed.replace(/[\x00-\x20\s]+/g, '').toLowerCase();
  if (
    stripped.startsWith('javascript:') ||
    stripped.startsWith('data:') ||
    stripped.startsWith('vbscript:') ||
    stripped.startsWith('file:') ||
    stripped.startsWith('blob:')
  ) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol.toLowerCase() === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates cover image URLs (permits https:// and safe internal relative asset paths starting with /).
 */
export function isSafeCoverImageUrl(rawUrl: string): boolean {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return false;

  if (
    trimmed.startsWith('//') ||
    trimmed.startsWith('/\\') ||
    trimmed.startsWith('\\\\') ||
    trimmed.startsWith('\\/')
  ) {
    return false;
  }

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  return isSafeContentImageUrl(trimmed);
}

