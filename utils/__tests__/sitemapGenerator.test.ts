import { describe, it, expect } from 'vitest';
import { generateSitemap, generateRobotsTxt } from '../sitemapGenerator';
import type { Article } from '../../types';

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: '1',
  title: 'Title',
  summary: 'Summary',
  content: 'Content',
  author: 'Author',
  category: 'News',
  date: '2024-01-15T10:00:00.000Z',
  imageUrl: 'https://example.com/x.jpg',
  ...overrides,
});

describe('generateSitemap', () => {
  it('starts with the XML declaration and urlset', () => {
    const xml = generateSitemap([]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml.trim().endsWith('</urlset>')).toBe(true);
  });

  it('includes the standard static pages even when there are no articles', () => {
    const xml = generateSitemap([]);
    expect(xml).toContain('<loc>https://paqtebi.ge</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/saved</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/admin/login</loc>');
  });

  it('emits one <url> entry per article with id-based loc', () => {
    const articles = [makeArticle({ id: 'a1' }), makeArticle({ id: 'a2' })];
    const xml = generateSitemap(articles);
    expect(xml).toContain('<loc>https://paqtebi.ge/article/a1</loc>');
    expect(xml).toContain('<loc>https://paqtebi.ge/article/a2</loc>');
  });

  it('uses each article date as its lastmod (ISO format)', () => {
    const xml = generateSitemap([makeArticle({ id: 'x', date: '2024-01-15T10:00:00.000Z' })]);
    expect(xml).toContain('<lastmod>2024-01-15T10:00:00.000Z</lastmod>');
  });

  it('produces exactly 3 static urls plus one per article', () => {
    const articles = [makeArticle({ id: '1' }), makeArticle({ id: '2' }), makeArticle({ id: '3' })];
    const xml = generateSitemap(articles);
    const urlCount = (xml.match(/<url>/g) || []).length;
    expect(urlCount).toBe(3 + articles.length);
  });

  it('assigns appropriate priorities and changefreqs to static pages', () => {
    const xml = generateSitemap([]);
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge<\/loc>[\s\S]*?<changefreq>daily<\/changefreq>[\s\S]*?<priority>1\.0<\/priority>/
    );
    expect(xml).toMatch(
      /<loc>https:\/\/paqtebi\.ge\/admin\/login<\/loc>[\s\S]*?<priority>0\.3<\/priority>/
    );
  });
});

describe('generateRobotsTxt', () => {
  it('allows all user agents', () => {
    const txt = generateRobotsTxt();
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
  });

  it('points to the sitemap URL', () => {
    expect(generateRobotsTxt()).toContain('Sitemap: https://paqtebi.ge/sitemap.xml');
  });
});
