import axios from 'axios';
import * as cheerio from 'cheerio';
import {
  ResearchProvider,
  SearchResultItem,
  CompanyResearchItem,
} from './base';

/**
 * Lightweight web research:
 * - Tavily or Serper when API keys present
 * - Otherwise scrape-based search via DuckDuckGo HTML (best-effort, no key)
 * gpt-4o-mini has no native web search tool.
 */
export class WebResearchProvider extends ResearchProvider {
  public providerName = 'web';

  constructor(
    private readonly mode: 'tavily' | 'serper' | 'scrape',
    private readonly tavilyApiKey?: string,
    private readonly serperApiKey?: string,
  ) {
    super();
  }

  async search(query: string): Promise<SearchResultItem[]> {
    if (this.mode === 'tavily' && this.tavilyApiKey) {
      return this.searchTavily(query);
    }
    if (this.mode === 'serper' && this.serperApiKey) {
      return this.searchSerper(query);
    }
    return this.searchDuckDuckGo(query);
  }

  async findCompanies(category: string): Promise<CompanyResearchItem[]> {
    const results = await this.search(`${category} companies competitors`);
    return results.slice(0, 5).map((r) => ({
      company: r.title.split(/[-|:]/)[0].trim(),
      url: r.url,
      category,
      summary: r.excerpt,
      sources: [r],
    }));
  }

  async collectSources(topic: string): Promise<SearchResultItem[]> {
    return this.search(topic);
  }

  async scrapeUrl(url: string): Promise<{ title: string; text: string; url: string }> {
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    const response = await axios.get(normalized, {
      timeout: 15000,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; UseCaseStudioBot/1.0; +https://localhost)',
        Accept: 'text/html',
      },
      maxRedirects: 5,
      validateStatus: (s) => s < 400,
    });

    const $ = cheerio.load(response.data);
    $('script, style, noscript, iframe, svg').remove();
    const title = $('title').first().text().trim() || normalized;
    const metaDescription =
      $('meta[name="description"]').attr('content') ||
      $('meta[property="og:description"]').attr('content') ||
      '';
    const bodyText = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 12000);

    return {
      title,
      url: normalized,
      text: [metaDescription, bodyText].filter(Boolean).join('\n\n'),
    };
  }

  private async searchTavily(query: string): Promise<SearchResultItem[]> {
    const res = await axios.post(
      'https://api.tavily.com/search',
      {
        api_key: this.tavilyApiKey,
        query,
        search_depth: 'basic',
        max_results: 5,
      },
      { timeout: 20000 },
    );

    const results = res.data?.results || [];
    return results.map((r: { title?: string; url?: string; content?: string }) => ({
      title: r.title || 'Untitled',
      publisher: this.hostname(r.url || ''),
      url: r.url || '',
      excerpt: r.content || '',
    }));
  }

  private async searchSerper(query: string): Promise<SearchResultItem[]> {
    const res = await axios.post(
      'https://google.serper.dev/search',
      { q: query, num: 5 },
      {
        timeout: 20000,
        headers: {
          'X-API-KEY': this.serperApiKey,
          'Content-Type': 'application/json',
        },
      },
    );

    const organic = res.data?.organic || [];
    return organic.map(
      (r: { title?: string; link?: string; snippet?: string }) => ({
        title: r.title || 'Untitled',
        publisher: this.hostname(r.link || ''),
        url: r.link || '',
        excerpt: r.snippet || '',
      }),
    );
  }

  private async searchDuckDuckGo(query: string): Promise<SearchResultItem[]> {
    try {
      const res = await axios.get('https://html.duckduckgo.com/html/', {
        params: { q: query },
        timeout: 15000,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; UseCaseStudioBot/1.0)',
        },
      });
      const $ = cheerio.load(res.data);
      const items: SearchResultItem[] = [];
      $('.result').each((_, el) => {
        if (items.length >= 5) return;
        const title = $(el).find('.result__a').text().trim();
        const rawUrl = $(el).find('.result__a').attr('href') || '';
        const url = this.resolveDuckDuckGoUrl(rawUrl);
        const excerpt = $(el).find('.result__snippet').text().trim();
        if (title && url) {
          items.push({
            title,
            url,
            publisher: this.hostname(url),
            excerpt,
          });
        }
      });
      return items;
    } catch {
      return [];
    }
  }

  private resolveDuckDuckGoUrl(href: string): string {
    if (!href) return '';
    try {
      const absolute = href.startsWith('http') ? href : `https:${href}`;
      const parsed = new URL(absolute);
      const redirectTarget = parsed.searchParams.get('uddg');
      return redirectTarget ? decodeURIComponent(redirectTarget) : absolute;
    } catch {
      return href;
    }
  }

  private hostname(url: string): string {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return 'web';
    }
  }
}
