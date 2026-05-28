import { describe, it, expect } from 'vitest';
import { generateSitemap, generateRobotsTxt } from '../sitemapGenerator';
import type { Article } from '../../types';

const buildArticle = (overrides: Partial<Article> = {}): Article => ({
  id: 'a1',
  title: 't',
  summary: 's',
  content: 'c',
  author: 'a',
  category: 'cat',
  date: '2025-01-15T10:00:00.000Z',
  imageUrl: 'https://example.com/x.jpg',
  ...overrides,
});

describe('generateSitemap', () => {
  it('starts with XML declaration and urlset namespace', () => {
    const xml = generateSitemap([]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml.trim().endsWith('</urlset>')).toBe(true);
  });

  it('always includes the static homepage, saved, and admin login URLs', () => {
    const xml = generateSitemap([]);
    expect(xml).toContain('<loc>https://paqtebi.ge</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/saved</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/admin/login</loc>');
  });

  it('uses the expected priority/changefreq values for static pages', () => {
    const xml = generateSitemap([]);
    // Homepage section
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge<\/loc>[\s\S]*?<changefreq>daily<\/changefreq>[\s\S]*?<priority>1\.0<\/priority>/
    );
    // Saved page
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge\/saved<\/loc>[\s\S]*?<changefreq>weekly<\/changefreq>[\s\S]*?<priority>0\.8<\/priority>/
    );
    // Admin login
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge\/admin\/login<\/loc>[\s\S]*?<changefreq>monthly<\/changefreq>[\s\S]*?<priority>0\.3<\/priority>/
    );
  });

  it('renders one <url> entry per article with the article date', () => {
    const articles = [
      buildArticle({ id: '1', date: '2025-01-15T10:00:00.000Z' }),
      buildArticle({ id: '2', date: '2025-02-20T08:00:00.000Z' }),
    ];
    const xml = generateSitemap(articles);
    expect(xml).toContain('<loc>https://paqtebi.ge/article/1</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/article/2</loc>');
    expect(xml).toContain('<lastmod>2025-01-15T10:00:00.000Z</lastmod>');
    expect(xml).toContain('<lastmod>2025-02-20T08:00:00.000Z</lastmod>');
    // Three static URLs + 2 article URLs
    const urlCount = (xml.match(/<url>/g) || []).length;
    expect(urlCount).toBe(5);
  });

  it('produces only static URLs when no articles are passed', () => {
    const xml = generateSitemap([]);
    expect((xml.match(/<url>/g) || []).length).toBe(3);
    expect(xml).not.toContain('/article/');
  });
});

describe('generateRobotsTxt', () => {
  it('allows all user agents', () => {
    const txt = generateRobotsTxt();
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
  });

  it('references the sitemap location', () => {
    expect(generateRobotsTxt()).toContain('Sitemap: https://paqtebi.ge/sitemap.xml');
  });
});
