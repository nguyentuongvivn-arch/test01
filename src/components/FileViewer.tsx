import { useState, useEffect } from "react";
import { X, Save, History as HistoryIcon, Download } from "lucide-react";
import { format } from "date-fns";

export function FileViewer({
  path,
  name,
  onClose,
}: {
  path: string;
  name: string;
  onClose: () => void;
}) {
  const [content, setContent] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const ext = name.split(".").pop()?.toLowerCase() || "";
  const isImage = ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext);
  const isPdf = ext === "pdf";
  const isVideo = ["mp4", "webm", "ogg", "mov"].includes(ext);
  const isAudio = ["mp3", "wav", "m4a"].includes(ext);
  const isText = ["txt", "md", "js", "ts", "jsx", "tsx", "json", "html", "css", "csv", "xml", "log", "sql"].includes(ext);

  useEffect(() => {
    if (isText) {
      fetch(`/api/file-content?path=${encodeURIComponent(path)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.content !== undefined) {
            setContent(data.content);
          }
        });
    }

    fetch(`/api/history?path=${encodeURIComponent(path)}`)
      .then((res) => res.json())
      .then((data) => setHistory(data.history || []));
  }, [path, isText]);

  const handleSave = async () => {
    if (!isText || content === null) return;
    await fetch("/api/file-content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path, content }),
    });
    setIsEditing(false);
    
    fetch(`/api/history?path=${encodeURIComponent(path)}`)
      .then((res) => res.json())
      .then((data) => setHistory(data.history || []));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 sm:p-8">
      <div className="bg-white dark:bg-gray-900 rounded-xl w-full max-w-5xl h-full flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-3">
            <h2 className="font-medium text-gray-900 dark:text-gray-100">{name}</h2>
            {isText && (
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                {isEditing ? "View Mode" : "Edit"}
              </button>
            )}
            <a
              href={`/api/view?path=${encodeURIComponent(path)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400 rounded-md hover:bg-blue-200 dark:hover:bg-blue-900 transition-colors font-medium ml-2"
            >
              Open in New Tab
            </a>
          </div>
          <div className="flex items-center gap-2 text-gray-500">
             <button
              onClick={() => setShowHistory(!showHistory)}
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md"
              title="History"
            >
              <HistoryIcon className="w-5 h-5" />
            </button>
            <a
              href={`/api/download?path=${encodeURIComponent(path)}`}
              download
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </a>
            {isEditing && (
              <button
                onClick={handleSave}
                className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md text-blue-600"
                title="Save"
              >
                <Save className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex items-center justify-center bg-gray-100 dark:bg-gray-900 overflow-auto relative">
            {isImage ? (
              <img
                src={`/api/view?path=${encodeURIComponent(path)}`}
                alt={name}
                className="max-w-full max-h-full object-contain shadow-lg"
              />
            ) : isVideo ? (
              <video
                src={`/api/view?path=${encodeURIComponent(path)}`}
                controls
                autoPlay
                className="max-w-full max-h-full object-contain shadow-lg"
              />
            ) : isAudio ? (
              <div className="flex flex-col items-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl">
                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>
                </div>
                <p className="font-medium text-gray-900 dark:text-gray-100 mb-6 truncate max-w-xs">{name}</p>
                <audio
                  src={`/api/view?path=${encodeURIComponent(path)}`}
                  controls
                  autoPlay
                  className="w-full max-w-md"
                />
              </div>
            ) : isPdf ? (
              <iframe
                src={`/api/view?path=${encodeURIComponent(path)}`}
                className="w-full h-full border-none"
                title={name}
              />
            ) : isText && content !== null ? (
              isEditing ? (
                <textarea
                  className="w-full h-full p-6 text-sm font-mono bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 outline-none resize-none"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  spellCheck={false}
                />
              ) : (
                <div className="w-full h-full p-6 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 overflow-auto text-sm font-mono whitespace-pre-wrap">
                  {content}
                </div>
              )
            ) : (
              <div className="text-gray-500 flex flex-col items-center">
                <p>Preview not available for this file type.</p>
                <a
                  href={`/api/download?path=${encodeURIComponent(path)}`}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium"
                >
                  Download to view
                </a>
              </div>
            )}
          </div>

          {showHistory && (
            <div className="w-64 border-l dark:border-gray-800 bg-white dark:bg-gray-900 p-4 overflow-y-auto">
              <h3 className="font-semibold text-sm mb-4">File History</h3>
              {history.length === 0 ? (
                <p className="text-sm text-gray-500">No history available.</p>
              ) : (
                <div className="space-y-4">
                  {[...history].reverse().map((h: any, i: number) => (
                    <div key={i} className="text-sm border-l-2 border-gray-200 dark:border-gray-700 pl-3">
                      <div className="font-medium capitalize text-gray-800 dark:text-gray-200">{h.action}</div>
                      <div className="text-xs text-gray-500">{format(new Date(h.date), "MMM d, yyyy HH:mm")}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
