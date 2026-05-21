import React from "react";
import { ViewMode } from "../types";
import { FolderPlus, Upload, Grid3X3, Grid2X2, Menu, LayoutList, AlignJustify } from "lucide-react";
import { cn } from "../lib/utils";

export function Toolbar({
  viewMode,
  setViewMode,
  onCreateFolder,
  onUpload
}: {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  onCreateFolder: () => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {

  const toggleViewMode = () => {
    const modes: ViewMode[] = ['list', 'list-large', 'grid-1', 'grid-2', 'grid-4'];
    const nextIndex = (modes.indexOf(viewMode) + 1) % modes.length;
    setViewMode(modes[nextIndex]);
  };

  const ViewIcon = {
    'list': LayoutList,
    'list-large': AlignJustify,
    'grid-1': Menu,
    'grid-2': Grid2X2,
    'grid-4': Grid3X3
  }[viewMode];

  return (
    <div className="h-12 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-6 shrink-0 bg-white dark:bg-gray-950">
      <div className="flex items-center space-x-4">
        <button
          onClick={onCreateFolder}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
        >
          <FolderPlus className="w-4 h-4" />
          <span className="hidden sm:inline">New Folder</span>
        </button>
        <label className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors cursor-pointer">
          <Upload className="w-4 h-4" />
          <span className="hidden sm:inline">Upload</span>
          <input type="file" multiple className="hidden" onChange={onUpload} />
        </label>
      </div>
      
      <div className="flex items-center space-x-1 border rounded-lg p-1 bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setViewMode('list')}
          className={cn("p-1 rounded transition", viewMode === 'list' ? "bg-white shadow-sm text-blue-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300")}
          title="List View"
        >
          <LayoutList className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('list-large')}
          className={cn("p-1 rounded transition", viewMode === 'list-large' ? "bg-white shadow-sm text-blue-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300")}
          title="Large List View"
        >
          <AlignJustify className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('grid-1')}
          className={cn("p-1 rounded transition", viewMode === 'grid-1' ? "bg-white shadow-sm text-blue-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300")}
          title="Compact Grid"
        >
          <Menu className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('grid-2')}
          className={cn("p-1 rounded transition", viewMode === 'grid-2' ? "bg-white shadow-sm text-blue-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300")}
        >
          <Grid2X2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => setViewMode('grid-4')}
          className={cn("p-1 rounded transition", viewMode === 'grid-4' ? "bg-white shadow-sm text-blue-600 ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700" : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300")}
        >
          <Grid3X3 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
