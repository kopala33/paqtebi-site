import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { generateSitemap, generateRobotsTxt } from '../../utils/sitemapGenerator';
import { Article } from '../../types';

const FIXED_DATE = new Date('2026-01-15T12:00:00.000Z');

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: '1',
  title: 'Article',
  summary: '',
  content: '',
  author: 'Author',
  category: 'News',
  date: '2026-01-10T08:30:00.000Z',
  imageUrl: 'https://example.com/img.jpg',
  ...overrides,
});

describe('sitemapGenerator', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(FIXED_DATE);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('generateSitemap', () => {
    it('produces a valid xml urlset with the homepage, saved and admin pages', () => {
      const xml = generateSitemap([]);

      expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
      expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
      expect(xml).toContain('<loc>https://paqtebi.ge</loc>');
      expect(xml).toContain('<loc>https://paqtebi.ge/saved</loc>');
      expect(xml).toContain('<loc>https://paqtebi.ge/admin/login</loc>');
      expect(xml.trim().endsWith('</urlset>')).toBe(true);
    });

    it('includes each article url with its date as lastmod', () => {
      const articles = [
        makeArticle({ id: 'a', date: '2026-01-10T08:30:00.000Z' }),
        makeArticle({ id: 'b', date: '2026-01-11T09:00:00.000Z' }),
      ];

      const xml = generateSitemap(articles);

      expect(xml).toContain('<loc>https://paqtebi.ge/article/a</loc>');
      expect(xml).toContain('<lastmod>2026-01-10T08:30:00.000Z</lastmod>');
      expect(xml).toContain('<loc>https://paqtebi.ge/article/b</loc>');
      expect(xml).toContain('<lastmod>2026-01-11T09:00:00.000Z</lastmod>');
    });

    it('uses the current timestamp for the static pages lastmod', () => {
      const xml = generateSitemap([]);
      // Date.now is mocked to FIXED_NOW -> ISO 2026-01-15T12:00:00.000Z
      expect(xml).toContain('<lastmod>2026-01-15T12:00:00.000Z</lastmod>');
    });

    it('assigns the expected priorities to each section', () => {
      const xml = generateSitemap([makeArticle({ id: 'a' })]);

      expect(xml).toContain('<priority>1.0</priority>'); // homepage
      expect(xml).toContain('<priority>0.8</priority>'); // saved
      expect(xml).toContain('<priority>0.3</priority>'); // admin login
      expect(xml).toContain('<priority>0.7</priority>'); // article
    });
  });

  describe('generateRobotsTxt', () => {
    it('allows all user agents and points to the sitemap', () => {
      const robots = generateRobotsTxt();

      expect(robots).toContain('User-agent: *');
      expect(robots).toContain('Allow: /');
      expect(robots).toContain('Sitemap: https://paqtebi.ge/sitemap.xml');
    });
  });
});
