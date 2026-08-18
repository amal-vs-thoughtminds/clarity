export interface SearchResultItem {
  title: string;
  publisher: string;
  url: string;
  publication_date?: string;
  excerpt: string;
}

export interface CompanyResearchItem {
  company: string;
  product?: string;
  url?: string;
  category: string;
  summary: string;
  sources: SearchResultItem[];
}

export abstract class ResearchProvider {
  abstract providerName: string;

  abstract search(query: string): Promise<SearchResultItem[]>;
  abstract findCompanies(category: string): Promise<CompanyResearchItem[]>;
  abstract collectSources(topic: string): Promise<SearchResultItem[]>;
}
