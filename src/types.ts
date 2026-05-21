export interface FileItem {
  name: string;
  isDirectory: boolean;
  size: number;
  lastModified: string;
  path: string;
}

export type ViewMode = 'list' | 'list-large' | 'grid-1' | 'grid-2' | 'grid-4';
