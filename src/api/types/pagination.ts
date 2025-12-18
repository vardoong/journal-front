export type PageMeta = {
  page: number;      // 1-based
  size: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
};

export type PageEnvelope<T> = {
  items: T[];
  pageMeta: PageMeta;
};