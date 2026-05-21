import React, { useState } from "react";

export function PromptModal({ 
  title, 
  initialValue = "", 
  placeholder = "", 
  onSubmit, 
  onClose 
}: { 
  title: string; 
  initialValue?: string; 
  placeholder?: string; 
  onSubmit: (val: string) => void; 
  onClose: () => void; 
}) {
  const [value, setValue] = useState(initialValue);
  
  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl max-w-sm w-full p-6 shadow-xl relative">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">{title}</h3>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(value); }}>
          <input
            autoFocus
            className="w-full px-3 py-2 border dark:border-gray-700 rounded-md bg-transparent mb-4 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder={placeholder}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-700 dark:text-gray-300 transition-colors text-sm font-medium">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors text-sm font-medium">Submit</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ConfirmModal({ 
  title, 
  message, 
  onConfirm, 
  onClose 
}: { 
  title: string; 
  message: string; 
  onConfirm: () => void; 
  onClose: () => void; 
}) {
  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl max-w-sm w-full p-6 shadow-xl relative">
        <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{title}</h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md text-gray-700 dark:text-gray-300 transition-colors text-sm font-medium">Cancel</button>
          <button onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-colors text-sm font-medium">Confirm</button>
        </div>
      </div>
    </div>
  );
}
