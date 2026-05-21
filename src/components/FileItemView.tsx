import React, { useState } from "react";
import { FileItem, ViewMode } from "../types";
import { format } from "date-fns";
import { FileIcon } from "./FileIcon";
import { PdfThumbnail } from "./PdfThumbnail";
import { cn } from "../lib/utils";
import { MoreVertical } from "lucide-react";

export function FileItemView({
  item,
  viewMode,
  onClick,
  onAction
}: {
  item: FileItem;
  viewMode: ViewMode;
  onClick: () => void;
  onAction: (action: string) => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const handleAction = (e: React.MouseEvent, action: string) => {
    e.stopPropagation();
    setShowMenu(false);
    onAction(action);
  };

  if (viewMode === 'list' || viewMode === 'list-large') {
    const isLarge = viewMode === 'list-large';
    return (
      <div 
        onClick={onClick}
        className={cn(
          "flex items-center hover:bg-gray-100 dark:hover:bg-gray-800/50 rounded-lg cursor-pointer group transition-colors border-b dark:border-gray-800 last:border-0",
          isLarge ? "p-4 sm:p-6 mb-2 border hover:border-blue-200 dark:hover:border-blue-700 shadow-sm bg-white dark:bg-gray-800/40" : "p-3"
        )}
      >
        {!item.isDirectory && /\.(jpg|jpeg|png|gif|webp|svg|mp4|webm|pdf)$/i.test(item.name) ? (
          item.name.toLowerCase().endsWith('.pdf') ? (
            <PdfThumbnail 
              url={`/api/view?path=${encodeURIComponent(item.path)}`} 
              className={cn("shrink-0 shadow-sm", isLarge ? "w-16 h-16 mr-6 rounded" : "w-8 h-8 mr-4 rounded-sm")} 
            />
          ) : item.name.toLowerCase().match(/\.(mp4|webm)$/) ? (
            <video 
              src={`/api/view?path=${encodeURIComponent(item.path)}`} 
              className={cn("object-cover rounded bg-gray-100 dark:bg-gray-800 shrink-0", isLarge ? "w-16 h-16 mr-6 shadow-sm" : "w-8 h-8 mr-4")}
              muted
            />
          ) : (
          <img 
            src={`/api/view?path=${encodeURIComponent(item.path)}`} 
            alt={item.name}
            loading="lazy"
            className={cn("object-cover rounded bg-gray-100 dark:bg-gray-800 shrink-0", isLarge ? "w-16 h-16 mr-6 shadow-sm" : "w-8 h-8 mr-4")}
          />
          )
        ) : (
          <div className={cn("flex items-center justify-center shrink-0", isLarge ? "bg-blue-50/50 dark:bg-blue-900/20 rounded-lg w-16 h-16 mr-6" : "w-8 h-8 mr-4")}>
            <FileIcon name={item.name} isDirectory={item.isDirectory} className={cn("text-blue-500", isLarge ? "w-8 h-8" : "w-6 h-6")} />
          </div>
        )}
        <div className="flex-1 min-w-0 pr-4">
          <p className={cn("truncate font-medium text-gray-900 dark:text-gray-100", isLarge && "text-base sm:text-lg")}>{item.name}</p>
        </div>
        <div className={cn("w-32 text-gray-500 hidden sm:block", isLarge ? "text-base" : "text-sm")}>
          {item.isDirectory ? '--' : formatSize(item.size)}
        </div>
        <div className={cn("w-40 text-gray-500 hidden md:block", isLarge ? "text-base" : "text-sm")}>
          {format(new Date(item.lastModified), "MMM dd, yyyy")}
        </div>
        
        <div className="relative">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
          >
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>
          {showMenu && (
             <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 shadow-lg rounded-md border dark:border-gray-700 py-1 z-10">
               <button onClick={(e) => handleAction(e, 'rename')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Rename</button>
               <button onClick={(e) => handleAction(e, 'move')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Move</button>
               <button onClick={(e) => handleAction(e, 'delete')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600">Delete</button>
               {!item.isDirectory && (
                 <>
                   <button onClick={(e) => handleAction(e, 'edit')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400">Edit / Details</button>
                   <button onClick={(e) => handleAction(e, 'download')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Download</button>
                   <button onClick={(e) => handleAction(e, 'share')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Share</button>
                 </>
               )}
             </div>
          )}
        </div>
      </div>
    );
  }

  // Grid modes
  const isMedia = !item.isDirectory && /\.(jpg|jpeg|png|gif|webp|svg|mp4|webm|pdf)$/i.test(item.name);
  const isVideo = isMedia && /\.(mp4|webm)$/i.test(item.name);
  const isPdf = isMedia && /\.pdf$/i.test(item.name);

  return (
    <div 
      onClick={onClick}
      className={cn(
        "relative p-2 sm:p-3 rounded-xl cursor-pointer group transition-all duration-200 shadow-sm flex flex-col items-center",
        item.isDirectory 
          ? "border border-blue-200 bg-blue-50/30 hover:bg-blue-50/50 dark:border-blue-900/50 dark:bg-blue-900/20" 
          : "border border-gray-100 hover:border-blue-200 bg-white dark:bg-gray-800 dark:border-gray-700 dark:hover:border-blue-500"
      )}
    >
      <div className={cn("relative flex items-center justify-center w-full aspect-square overflow-hidden rounded-lg", !isMedia && !item.isDirectory && "bg-gray-50 dark:bg-gray-900")}>
        {isMedia ? (
          isVideo ? (
            <video 
              src={`/api/view?path=${encodeURIComponent(item.path)}`} 
              className="w-full h-full object-cover"
              muted
              loop
              onMouseOver={e => (e.target as HTMLVideoElement).play()}
              onMouseOut={e => {
                const target = e.target as HTMLVideoElement;
                target.pause();
                target.currentTime = 0;
              }}
            />
          ) : isPdf ? (
            <PdfThumbnail 
              url={`/api/view?path=${encodeURIComponent(item.path)}`} 
              className="w-full h-full group-hover:scale-105 transition-transform duration-300" 
            />
          ) : (
            <img 
              src={`/api/view?path=${encodeURIComponent(item.path)}`} 
              alt={item.name}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )
        ) : (
          <FileIcon 
            name={item.name} 
            isDirectory={item.isDirectory} 
            className={cn(
               "text-blue-500 transition-transform group-hover:scale-110",
               viewMode === 'grid-1' ? "w-16 h-16" : (viewMode === 'grid-2' ? "w-12 h-12" : "w-10 h-10")
            )} 
          />
        )}
      </div>
      
      <div className={cn("min-w-0 w-full mt-2 flex-col items-center text-center", (!item.isDirectory) ? "hidden lg:flex" : "flex")}>
        <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate w-full block px-1">
          {item.name}
        </span>
        <span className="text-[10px] text-gray-500 truncate mt-0.5 block">
          {item.isDirectory ? "Folder" : formatSize(item.size)}
        </span>
      </div>

      <div className="absolute right-2 top-2 z-10">
        <button 
          onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
          className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-gray-200 dark:hover:bg-gray-700 transition bg-white/80 dark:bg-black/50 text-gray-700 dark:text-gray-200 shadow-sm"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
        {showMenu && (
          <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-gray-800 shadow-xl rounded-md border dark:border-gray-700 py-1 origin-top-right">
            <button onClick={(e) => handleAction(e, 'rename')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Rename</button>
            <button onClick={(e) => handleAction(e, 'move')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Move</button>
            <button onClick={(e) => handleAction(e, 'delete')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-600">Delete</button>
            {!item.isDirectory && (
              <>
                <button onClick={(e) => handleAction(e, 'edit')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-blue-600 dark:text-blue-400">Edit / Details</button>
                <button onClick={(e) => handleAction(e, 'download')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Download</button>
                <button onClick={(e) => handleAction(e, 'share')} className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">Share</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
