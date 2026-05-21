import { File, FileText, Image as ImageIcon, Folder, FileArchive, FileCode, FileType2 } from "lucide-react";

export function FileIcon({ name, isDirectory, className }: { name: string; isDirectory: boolean; className?: string }) {
  if (isDirectory) return <Folder className={className} fill="currentColor" strokeWidth={1} />;

  const ext = name.split('.').pop()?.toLowerCase();
  
  switch (ext) {
    case 'pdf': return <FileType2 className={className} />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'webp':
    case 'svg':
      return <ImageIcon className={className} />;
    case 'zip':
    case 'rar':
    case 'tar':
    case 'gz':
      return <FileArchive className={className} />;
    case 'js':
    case 'ts':
    case 'jsx':
    case 'tsx':
    case 'html':
    case 'css':
    case 'json':
      return <FileCode className={className} />;
    case 'txt':
    case 'md':
      return <FileText className={className} />;
    default:
      return <File className={className} />;
  }
}
