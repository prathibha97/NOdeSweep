import type { Dependency, Project } from './types';

const names = [
  'atlas-dashboard',
  'old-storefront',
  'design-system',
  'weekend-experiment',
  'nodesweep',
  'client-portal',
  'docs-site',
  'recipe-notebook',
  'event-checkin',
  'portfolio-v2',
  'weather-station',
  'api-playground',
  'task-board',
  'photo-journal',
  'habit-tracker',
  'component-lab',
  'markdown-editor',
  'link-library',
];
export const demoProjects: Project[] = names.map((name, index) => ({
  id: `demo-${index}`,
  name,
  path: `/Developer/${name}`,
  lastScanId: `sample-scan-${index}`,
  lastScanDate: new Date(Date.UTC(2026, 11, 1 - index)).toISOString(),
  nodeModulesSize: Math.round((4.8 / (index + 1)) * 1024 ** 3),
  totalSize: Math.round((5.6 / (index + 1)) * 1024 ** 3),
  dependencyCount: 86 - index * 3,
}));
export const demoPackages: Record<string, Dependency[]> = Object.fromEntries(
  demoProjects.map((project, index) => [
    project.id,
    [
      {
        id: 'compiler',
        name: '@next/swc',
        version: '16.4.6',
        size: Math.round((184 * 1024 ** 2) / (index + 1)),
      },
      {
        id: 'typescript',
        name: 'typescript',
        version: '5.9.3',
        size: 23 * 1024 ** 2,
      },
      {
        id: 'react',
        name: 'react-dom',
        version: '19.2.0',
        size: 7 * 1024 ** 2,
      },
    ],
  ]),
);
