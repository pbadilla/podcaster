import { FilterXSS } from 'xss';
import type { HtmlSanitizer } from './htmlSanitizer';

const text: string[] = [];

const filter = new FilterXSS({
  whiteList: {
    a: ['href'],
    b: text,
    blockquote: text,
    br: text,
    em: text,
    i: text,
    li: text,
    ol: text,
    p: text,
    span: text,
    strong: text,
    u: text,
    ul: text,
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style', 'iframe', 'object'],
});

export const xssHtmlSanitizer: HtmlSanitizer = {
  sanitize: (html) =>
    filter.process(html).replace(/<a /g, '<a target="_blank" rel="noopener noreferrer" '),
};
