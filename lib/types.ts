export type NewsItem = {
  id: string;
  title: string;
  contentHtml: string; // stored rich text HTML
  author: string;
  date: string; // ISO string
  featuredImage: string; // path under /assets
  categories: string[];
  featured?: boolean;
};

export type ApiError = {
  error: string;
};