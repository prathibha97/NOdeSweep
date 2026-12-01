'use client';
import { useState } from 'react';
import type { ProjectQuery } from './types';

export function useProjectQuery() {
  const [query, setQuery] = useState<ProjectQuery>({
    page: 1,
    pageSize: 10,
    search: '',
    sort: 'size',
  });
  const update = (change: Partial<ProjectQuery>) =>
    setQuery((current) => ({ ...current, page: 1, ...change }));
  return { query, update };
}
