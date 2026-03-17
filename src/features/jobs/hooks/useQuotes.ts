'use client';

import { useMemo, useState } from 'react';

import type { JobQuoteRow } from '../types/job.types';

export function useQuotes(initialQuotes: JobQuoteRow[] = []) {
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(initialQuotes[0]?.id ?? null);

  const summary = useMemo(() => {
    if (!initialQuotes.length) {
      return { averageAmount: 0, lowestQuote: null as JobQuoteRow | null };
    }

    const totalAmount = initialQuotes.reduce((sum, quote) => sum + quote.price, 0);
    const lowestQuote = [...initialQuotes].sort((left, right) => left.price - right.price)[0] ?? null;

    return {
      averageAmount: Math.round(totalAmount / initialQuotes.length),
      lowestQuote,
    };
  }, [initialQuotes]);

  return {
    quotes: initialQuotes,
    selectedQuoteId,
    setSelectedQuoteId,
    ...summary,
  };
}
