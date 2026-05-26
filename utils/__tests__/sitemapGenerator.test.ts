import { generateSitemap, generateRobotsTxt } from '../sitemapGenerator';
import { Article } from '../../types';

// Follows the convention in services/__tests__/security.test.ts.

const makeArticle = (overrides: Partial<Article> = {}): Article => ({
  id: 'a1',
  title: 't',
  summary: 's',
  content: 'c',
  author: 'a',
  category: 'cat',
  date: '2024-01-02T00:00:00.000Z',
  imageUrl: '',
  ...overrides,
});

describe('generateSitemap', () => {
  it('includes the XML prolog and urlset namespace', () => {
    const xml = generateSitemap([]);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')).toBe(true);
    expect(xml.trim().endsWith('</urlset>')).toBe(true);
  });

  it('contains the homepage, saved, and admin login entries with expected priorities', () => {
    const xml = generateSitemap([]);
    expect(xml.includes('<loc>https://paqtebi.ge</loc>')).toBe(true);
    expect(xml.includes('<loc>https://paqtebi.ge/saved</loc>')).toBe(true);
    expect(xml.includes('<loc>https://paqtebi.ge/admin/login</loc>')).toBe(true);
    expect(xml.includes('<priority>1.0</priority>')).toBe(true);
    expect(xml.includes('<priority>0.8</priority>')).toBe(true);
    expect(xml.includes('<priority>0.3</priority>')).toBe(true);
  });

  it('emits exactly three URL entries when there are no articles', () => {
    const xml = generateSitemap([]);
    const matches = xml.match(/<url>/g) ?? [];
    expect(matches.length).toBe(3);
  });

  it('emits one URL entry per article in addition to the three static entries', () => {
    const articles = [makeArticle({ id: 'a' }), makeArticle({ id: 'b' }), makeArticle({ id: 'c' })];
    const xml = generateSitemap(articles);
    const matches = xml.match(/<url>/g) ?? [];
    expect(matches.length).toBe(3 + articles.length);
  });

  it('includes each article id in its loc URL', () => {
    const articles = [makeArticle({ id: 'first' }), makeArticle({ id: 'second' })];
    const xml = generateSitemap(articles);
    expect(xml.includes('<loc>https://paqtebi.ge/article/first</loc>')).toBe(true);
    expect(xml.includes('<loc>https://paqtebi.ge/article/second</loc>')).toBe(true);
  });

  it('uses the article date as the lastmod for article entries', () => {
    const xml = generateSitemap([makeArticle({ id: 'x', date: '2024-01-02T00:00:00.000Z' })]);
    expect(xml.includes('<lastmod>2024-01-02T00:00:00.000Z</lastmod>')).toBe(true);
  });

  it('marks article entries as monthly changefreq with 0.7 priority', () => {
    const xml = generateSitemap([makeArticle({ id: 'x' })]);
    // The article block is the last <url> block before </urlset>.
    const lastUrl = xml.substring(xml.lastIndexOf('<url>'), xml.lastIndexOf('</url>') + '</url>'.length);
    expect(lastUrl.includes('<priority>0.7</priority>')).toBe(true);
    expect(lastUrl.includes('<changefreq>monthly</changefreq>')).toBe(true);
  });
});

describe('generateRobotsTxt', () => {
  it('allows all user agents', () => {
    const out = generateRobotsTxt();
    expect(out.includes('User-agent: *')).toBe(true);
    expect(out.includes('Allow: /')).toBe(true);
  });

  it('points to the sitemap URL', () => {
    expect(generateRobotsTxt().includes('Sitemap: https://paqtebi.ge/sitemap.xml')).toBe(true);
  });
});

declare const describe: any;
declare const it: any;
declare const expect: any;
