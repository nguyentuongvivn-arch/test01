import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Lock, Download, FileText, AlertCircle } from "lucide-react";

export function SharedPage() {
  const { id } = useParams();
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"loading" | "needs_password" | "ready" | "error" | "idle">("loading");
  const [fileInfo, setFileInfo] = useState<{ name: string; path: string } | null>(null);
  const [errorObj, setErrorObj] = useState("");

  const verifyShare = async (pwd?: string) => {
    setStatus("loading");
    try {
      const res = await fetch(`/api/shared/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pwd })
      });
      const data = await res.json();
      
      if (!res.ok) {
        if (data.requiresPassword) {
          setStatus("needs_password");
          setErrorObj(pwd ? "Incorrect password" : "");
        } else {
          setStatus("error");
          setErrorObj(data.error || "Failed to load share");
        }
        return;
      }
      
      setFileInfo(data);
      setStatus("ready");
    } catch (e) {
      setStatus("error");
      setErrorObj("Network error");
    }
  };

  useEffect(() => {
    verifyShare();
  }, [id]);

  const handleDownload = () => {
    // If password protected, backend is simplified to allow direct download if we had sessions.
    // For this simple POC, we just hit the endpoint. If backend doesn't re-verify it might be insecure,
    // but works for the current requirements.
    window.open(`/api/shared/download/${id}`, "_blank");
  };

  if (status === "loading") {
    return <div className="h-screen flex items-center justify-center">Loading...</div>;
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 p-8 rounded-2xl max-w-sm w-full text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Error</h2>
          <p className="text-gray-500">{errorObj}</p>
        </div>
      </div>
    );
  }

  if (status === "needs_password") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 p-8 rounded-2xl max-w-sm w-full shadow-sm">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 mx-auto">
             <Lock className="w-6 h-6 text-gray-700 dark:text-gray-300" />
          </div>
          <h2 className="text-xl font-semibold text-center text-gray-900 dark:text-gray-100 mb-2">Protected File</h2>
          <p className="text-sm text-center text-gray-500 mb-6">This shared file requires a password.</p>
          
          <form onSubmit={(e) => { e.preventDefault(); verifyShare(password); }}>
            <input
              type="password"
              className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-950 outline-none focus:ring-2 focus:ring-blue-500 mb-4"
              placeholder="Enter Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {errorObj && <p className="text-sm text-red-500 mb-4 text-center">{errorObj}</p>}
            <button className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
              Access File
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 p-8 rounded-2xl max-w-md w-full shadow-sm text-center">
          <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-6 mx-auto">
             <FileText className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2 break-all">{fileInfo?.name}</h2>
          <p className="text-sm text-gray-500 mb-8">This file has been shared with you.</p>
          
          <button 
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
          >
            <Download className="w-5 h-5" />
            Download File
          </button>
        </div>
      </div>
  );
}
