export type JobStatus = 'pending' | 'active' | 'completed' | 'failed';
export interface Project {
  id: string;
  name: string;
  path: string;
  description?: string;
  lastScanId: string | null;
  lastScanDate: string | null;
  nodeModulesSize: number;
  totalSize: number;
  dependencyCount: number;
}
export interface Dependency {
  id: string;
  name: string;
  version: string;
  size: number;
}
export interface ScanResult {
  id: string;
  path: string;
  size: number;
  dependencies?: Dependency[];
}
export interface ScanJob {
  id: string;
  status: JobStatus;
  createdAt: string;
  basePaths: string[];
  error?: string;
  totalNodeModulesFound: number;
}
export interface CleanupResult {
  path: string;
  sizeReclaimed: number;
  success: boolean;
  error?: string;
}
export interface CleanupJob {
  id: string;
  strategy: string;
  status: JobStatus;
  dryRun: boolean;
  targetPaths: string[];
  spaceReclaimed: number;
  createdAt: string;
  error?: string;
  results?: CleanupResult[];
}
export interface Dashboard {
  totalProjects: number;
  totalNodeModulesSize: number;
  totalDependencies: number;
  spaceReclaimed: number;
  recentScanJobs: ScanJob[];
  recentCleanupJobs: CleanupJob[];
  diskInfo: {
    totalSize: number | null;
    freeSize: number | null;
    usedSize: number | null;
    usedPercentage: number | null;
    mountPoint: string;
    error?: string;
  };
}
export interface Analysis {
  id: string;
  name: string;
  heaviestDependencies: {
    name: string;
    version: string;
    size: number;
    percentOfTotal: number;
  }[];
  unusedDependencies: { name: string; version: string; size: number }[];
  duplicatedDependencies: {
    name: string;
    versions: string[];
    totalSize: number;
  }[];
  optimizationSuggestions: {
    type: string;
    description: string;
    implementation: string;
  }[];
}

export interface PageInfo {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
export interface Page<T> extends PageInfo {
  items: T[];
}
export interface ProjectPage extends Page<Project> {
  summary: { storage: number; largest: number; unscanned: number };
}
export interface ProjectQuery {
  page: number;
  pageSize: number;
  search: string;
  sort: 'size' | 'name' | 'recent';
}
export interface ActivityJob {
  id: string;
  kind: 'scan' | 'cleanup';
  paths: string[];
  status: JobStatus;
  createdAt: string;
  dryRun?: boolean;
  spaceReclaimed?: number;
  totalNodeModulesFound?: number;
  error?: string;
}
