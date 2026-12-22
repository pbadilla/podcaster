import { describe, expect, it } from 'bun:test';
import { xssHtmlSanitizer } from './xssHtmlSanitizer';

const { sanitize } = xssHtmlSanitizer;

describe('xssHtmlSanitizer (episode descriptions from the API)', () => {
  it('keeps formatting tags', () => {
    expect(sanitize('<p>Hi <strong>there</strong><br><em>!</em></p>')).toBe(
      '<p>Hi <strong>there</strong><br><em>!</em></p>',
    );
  });

  it('removes scripts, styles and their content', () => {
    expect(sanitize('<p>ok</p><script>alert(1)</script><style>p{}</style>')).toBe('<p>ok</p>');
  });

  it('drops event handlers and javascript: URLs', () => {
    const html = sanitize(
      '<a href="javascript:alert(1)" onclick="x()">link</a><img src=x onerror=y>',
    );
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('onclick');
    expect(html).not.toContain('<img');
  });

  it('opens links in a new tab without opener access', () => {
    expect(sanitize('<a href="https://example.com" target="_self">site</a>')).toBe(
      '<a target="_blank" rel="noopener noreferrer" href="https://example.com">site</a>',
    );
  });
});
