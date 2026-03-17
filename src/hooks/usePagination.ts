'use client';

import { useMemo, useState } from 'react';

import type { PaginationState } from '@/types';

export function usePagination(initialPage = 0, initialPageSize = 10) {
  const [page, setPage] = useState(initialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);

  const pageInfo = useMemo<PaginationState>(
    () => ({
      page,
      pageSize,
      total,
    }),
    [page, pageSize, total],
  );

  return {
    pageInfo,
    setPage,
    setPageSize,
    setTotal,
    reset: () => {
      setPage(initialPage);
      setPageSize(initialPageSize);
      setTotal(0);
    },
  };
}
