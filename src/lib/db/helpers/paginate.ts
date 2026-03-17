export interface PaginationInput {
  page?: number;
  pageSize?: number;
}

export function getPagination(input: PaginationInput = {}) {
  const page = Math.max(1, input.page ?? 1);
  const pageSize = Math.max(1, Math.min(100, input.pageSize ?? 10));

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
}