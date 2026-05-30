import { describe, it, expect } from 'vitest';
import { generateSitemap, generateRobotsTxt } from '../sitemapGenerator';
import type { Article } from '../../types';

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: 'a-1',
  title: 'T',
  summary: 's',
  content: 'c',
  author: 'me',
  category: 'cat',
  date: '2025-01-01T00:00:00.000Z',
  imageUrl: 'https://example.com/img.jpg',
  ...overrides,
});

describe('generateSitemap', () => {
  it('starts with the XML declaration and urlset', () => {
    const xml = generateSitemap([]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n')).toBe(true);
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    );
    expect(xml.endsWith('</urlset>')).toBe(true);
  });

  it('always includes the homepage, saved, and admin/login canonical URLs', () => {
    const xml = generateSitemap([]);
    expect(xml).toContain('<loc>https://paqtebi.ge</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/saved</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/admin/login</loc>');
  });

  it('uses priority 1.0 for the homepage and 0.3 for admin login', () => {
    const xml = generateSitemap([]);
    // Homepage block
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge<\/loc>[\s\S]*?<priority>1\.0<\/priority>/,
    );
    // Admin block
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge\/admin\/login<\/loc>[\s\S]*?<priority>0\.3<\/priority>/,
    );
  });

  it('emits one <url> entry per article with the correct id', () => {
    const articles = [
      makeArticle({ id: 'abc', date: '2025-02-03T04:05:06.000Z' }),
      makeArticle({ id: 'xyz', date: '2024-12-31T23:59:59.000Z' }),
    ];
    const xml = generateSitemap(articles);
    expect(xml).toContain('<loc>https://paqtebi.ge/article/abc</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/article/xyz</loc>');
  });

  it('uses each article date as lastmod (ISO 8601)', () => {
    const xml = generateSitemap([
      makeArticle({ id: 'p1', date: '2025-02-03T04:05:06.000Z' }),
    ]);
    expect(xml).toContain('<lastmod>2025-02-03T04:05:06.000Z</lastmod>');
  });

  it('produces 3 base entries + 1 per article', () => {
    const xml = generateSitemap([
      makeArticle({ id: 'a' }),
      makeArticle({ id: 'b' }),
      makeArticle({ id: 'c' }),
    ]);
    const urlCount = (xml.match(/<url>/g) || []).length;
    expect(urlCount).toBe(3 + 3);
  });

  it('returns a sitemap with only base URLs when no articles are provided', () => {
    const xml = generateSitemap([]);
    const urlCount = (xml.match(/<url>/g) || []).length;
    expect(urlCount).toBe(3);
  });
});

describe('generateRobotsTxt', () => {
  it('allows all user agents and points to the sitemap URL', () => {
    const txt = generateRobotsTxt();
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
    expect(txt).toContain('Sitemap: https://paqtebi.ge/sitemap.xml');
  });

  it('ends with a trailing newline', () => {
    expect(generateRobotsTxt().endsWith('\n')).toBe(true);
  });
});
