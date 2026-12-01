'use client';
import { useCallback } from 'react';
import useSWR from 'swr';
import { api } from './api';
import type { Dashboard, ProjectPage, ProjectQuery } from './types';

export function useWorkspace(query: ProjectQuery) {
  const parameters = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    search: query.search,
    sort: query.sort,
  });
  const projects = useSWR<ProjectPage>(`/projects/page?${parameters}`, api, {
    refreshInterval: 5000,
    keepPreviousData: true,
  });
  const dashboard = useSWR<Dashboard>('/api/dashboard', api, {
    refreshInterval: 5000,
  });
  const refresh = useCallback(async () => {
    await Promise.allSettled([projects.mutate(), dashboard.mutate()]);
  }, [projects.mutate, dashboard.mutate]);
  return {
    projects: projects.data?.items,
    page: projects.data,
    dashboard: dashboard.data,
    isLoading: projects.isLoading,
    isValidating: projects.isValidating,
    error: projects.error || dashboard.error,
    refresh,
  };
}
