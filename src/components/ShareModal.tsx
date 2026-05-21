import { useState } from "react";
import { X, Copy, Check } from "lucide-react";

export function ShareModal({ itemPath, onClose }: { itemPath: string; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleShare = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/share", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: itemPath, password })
      });
      const data = await res.json();
      const link = `${window.location.origin}/shared/${data.shareId}`;
      setShareLink(link);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl max-w-sm w-full p-6 shadow-xl relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-500 hover:text-gray-700">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Share File</h3>
        
        {!shareLink ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Optional Password</label>
              <input
                type="text"
                placeholder="Leave blank for no password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border dark:border-gray-700 rounded-md bg-transparent text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={handleShare}
              disabled={loading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Link"}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-green-600 dark:text-green-400 font-medium">Link created successfully!</p>
            <div className="flex gap-2">
              <input 
                type="text" 
                readOnly 
                value={shareLink} 
                className="flex-1 px-3 py-2 border dark:border-gray-700 rounded-md bg-gray-50 dark:bg-gray-800 text-sm text-gray-600 dark:text-gray-400"
              />
              <button 
                onClick={copyLink}
                className="p-2 border dark:border-gray-700 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-500" />}
              </button>
            </div>
            <p className="text-xs text-gray-500">Anyone with this link can download the file.</p>
          </div>
        )}
      </div>
    </div>
  );
}
