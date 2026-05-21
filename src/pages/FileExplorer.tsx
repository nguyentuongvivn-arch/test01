import React, { useEffect, useState, useRef } from "react";
import { ChevronRight, Home, UploadCloud } from "lucide-react";
import { FileItem, ViewMode } from "../types";
import { Toolbar } from "../components/Toolbar";
import { FileItemView } from "../components/FileItemView";
import { FileViewer } from "../components/FileViewer";
import { ShareModal } from "../components/ShareModal";
import { PromptModal, ConfirmModal } from "../components/Dialogs";
import { cn } from "../lib/utils";

export function FileExplorer() {
  const [currentPath, setCurrentPath] = useState("/");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [sharingFile, setSharingFile] = useState<string | null>(null);
  const [promptConfig, setPromptConfig] = useState<{title: string, initial?: string, placeholder?: string, onSubmit: (val: string) => void} | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<{title: string, message: string, onConfirm: () => void} | null>(null);

  const breadcrumbs = currentPath.split("/").filter(Boolean);

  const fetchFiles = async (path: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/files?path=${encodeURIComponent(path)}`);
      if (res.ok) {
        const data = await res.json();
        // Sort folders first, then files by name
        const sorted = data.files.sort((a: FileItem, b: FileItem) => {
          if (a.isDirectory && !b.isDirectory) return -1;
          if (!a.isDirectory && b.isDirectory) return 1;
          return a.name.localeCompare(b.name);
        });
        setFiles(sorted);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFiles(currentPath);
  }, [currentPath]);

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    const target = e.target;
    const formData = new FormData();
    formData.append("path", currentPath);
    Array.from(target.files).forEach((file: File) => {
      formData.append("files", file);
    });

    try {
      setLoading(true);
      await fetch("/api/upload", { method: "POST", body: formData });
      fetchFiles(currentPath);
    } catch (e) {
      console.error(e);
    } finally {
      target.value = '';
    }
  };

  const handleCreateFolder = async () => {
    setPromptConfig({
      title: "New Folder Name",
      placeholder: "e.g. MyFolder",
      onSubmit: async (name) => {
        setPromptConfig(null);
        if (!name) return;
        try {
          await fetch("/api/folders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: currentPath, name }),
          });
          fetchFiles(currentPath);
        } catch (e) {
          console.error(e);
        }
      }
    });
  };

    const handleItemAction = async (item: FileItem, action: string) => {
    if (action === "delete") {
      setConfirmConfig({
        title: "Delete File",
        message: `Are you sure you want to delete ${item.name}? This action cannot be undone.`,
        onConfirm: async () => {
          setConfirmConfig(null);
          await fetch("/api/items", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: item.path }),
          });
          fetchFiles(currentPath);
        }
      });
    } else if (action === "rename") {
      setPromptConfig({
        title: "Rename File/Folder",
        initial: item.name,
        onSubmit: async (newName) => {
          setPromptConfig(null);
          if (!newName || newName === item.name) return;
          await fetch("/api/items/rename", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ path: item.path, newName }),
          });
          fetchFiles(currentPath);
        }
      });
    } else if (action === "move") {
      setPromptConfig({
        title: "Move File/Folder",
        placeholder: "Enter destination path (e.g. /myfolder)",
        onSubmit: async (destPath) => {
          setPromptConfig(null);
          if (!destPath) return;
          await fetch("/api/items/move", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sourcePath: item.path, destPath }),
          });
          fetchFiles(currentPath);
        }
      });
    } else if (action === "download") {
      const a = document.createElement("a");
      a.href = `/api/download?path=${encodeURIComponent(item.path)}`;
      a.download = item.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (action === "share") {
      setSharingFile(item.path);
    } else if (action === "edit") {
      setSelectedFile(item);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F3F4F6] font-sans overflow-hidden text-[#111827] dark:bg-gray-900 dark:text-gray-100">
      {/* Top Navigation Bar */}
      <header className="h-14 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold">F</div>
            <span className="font-semibold text-lg hidden sm:inline">LocalCloud</span>
          </div>
          <nav className="flex items-center bg-gray-100 dark:bg-gray-700/50 rounded-md px-2 py-1 space-x-1 text-sm text-gray-500 dark:text-gray-400 overflow-x-auto whitespace-nowrap scrollbar-hide max-w-xs sm:max-w-md">
            <button onClick={() => handleNavigate("/")} className="px-2 py-0.5 hover:bg-white dark:hover:bg-gray-600 rounded transition font-medium">Root</button>
            {breadcrumbs.map((crumb, idx) => {
              const path = "/" + breadcrumbs.slice(0, idx + 1).join("/");
              return (
                <React.Fragment key={path}>
                  <span>/</span>
                  <button
                    onClick={() => handleNavigate(path)}
                    className="px-2 py-0.5 hover:bg-white dark:hover:bg-gray-600 rounded transition font-medium text-blue-600 dark:text-blue-400"
                  >
                    {crumb}
                  </button>
                </React.Fragment>
              );
            })}
          </nav>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <main className="flex-1 flex flex-col bg-white dark:bg-gray-950 overflow-hidden">
          <Toolbar
            viewMode={viewMode}
            setViewMode={setViewMode}
            onCreateFolder={handleCreateFolder}
            onUpload={handleUpload}
          />

          <div className="flex-1 p-6 overflow-y-auto">
            {loading ? (
               <div className="flex items-center justify-center py-20">
                 <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
               </div>
            ) : files.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                <UploadCloud className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-1">Folder is empty</h3>
                <p className="text-sm text-gray-500">Upload files or create a folder to get started</p>
              </div>
            ) : (
              <div className={cn(
                 (viewMode === 'list' || viewMode === 'list-large') && "flex flex-col gap-2 font-sans w-full",
                 viewMode === 'grid-1' && "grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
                 viewMode === 'grid-2' && "grid gap-4 grid-cols-2 lg:grid-cols-4",
                 viewMode === 'grid-4' && "grid gap-6 grid-cols-4 md:grid-cols-6 lg:grid-cols-8"
              )}>
                {(viewMode === 'list' || viewMode === 'list-large') && (
                  <div className="flex items-center px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b dark:border-gray-800 mb-2">
                    <div className="w-10"></div>
                    <div className="flex-1">Name</div>
                    <div className="w-32 hidden sm:block">Size</div>
                    <div className="w-40 hidden md:block">Last Modified</div>
                    <div className="w-8"></div>
                  </div>
                )}
                {files.map((file) => (
                  <FileItemView
                    key={file.name}
                    item={file}
                    viewMode={viewMode}
                    onClick={() => {
                      if (file.isDirectory) {
                        handleNavigate(file.path);
                      } else {
                        window.open(`/api/view?path=${encodeURIComponent(file.path)}`, '_blank');
                      }
                    }}
                    onAction={(action) => handleItemAction(file, action)}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {selectedFile && (
        <FileViewer 
          path={selectedFile.path} 
          name={selectedFile.name} 
          onClose={() => setSelectedFile(null)} 
        />
      )}

      {sharingFile && (
        <ShareModal 
          itemPath={sharingFile} 
          onClose={() => setSharingFile(null)} 
        />
      )}

      {promptConfig && (
        <PromptModal
          title={promptConfig.title}
          initialValue={promptConfig.initial}
          placeholder={promptConfig.placeholder}
          onSubmit={promptConfig.onSubmit}
          onClose={() => setPromptConfig(null)}
        />
      )}

      {confirmConfig && (
        <ConfirmModal
          title={confirmConfig.title}
          message={confirmConfig.message}
          onConfirm={confirmConfig.onConfirm}
          onClose={() => setConfirmConfig(null)}
        />
      )}

      {/* Bottom Status Bar */}
      <footer className="h-7 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-4 flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-400 shrink-0 z-10">
        <div className="flex items-center space-x-4">
          <span>{files.length} items</span>
          <span className="hidden sm:inline">
            Total size: {(files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(1)} MB
          </span>
        </div>
        <div className="flex items-center space-x-3">
          <span className="flex items-center">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></div>
            Online
          </span>
        </div>
      </footer>
    </div>
  );
}
