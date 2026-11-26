import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  UploadCloud,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileCode,
  FileCheck,
  Eye,
  Download,
  MoreVertical,
  Trash2,
  Edit2,
  RefreshCw,
  ExternalLink,
  Copy,
  Info,
  AlertCircle,
  X,
  CheckCircle2
} from 'lucide-react';
import {
  StoredFileMetadata,
  FileModule,
  SupportedFileExtension
} from '../../types/fileStorage.types';
import { fileStorageService } from '../../services/fileStorageService';
import { FilePreviewModal } from './FilePreviewModal';
import { useSmartContextMenu } from '../contextmenu/SmartContextMenu';

interface SmartFileUploaderProps {
  module: FileModule;
  recordId?: string;
  department?: string;
  uploadedBy?: {
    id: string;
    name: string;
    role: 'admin' | 'faculty' | 'student';
    department?: string;
  };
  allowedExtensions?: SupportedFileExtension[];
  maxSizeBytes?: number;
  multiple?: boolean;
  title?: string;
  subtitle?: string;
  onFileUploaded?: (file: StoredFileMetadata) => void;
  onFileDeleted?: (fileId: string) => void;
  className?: string;
}

export const SmartFileUploader: React.FC<SmartFileUploaderProps> = ({
  module,
  recordId,
  department = 'Computer Science & Engineering',
  uploadedBy = {
    id: 'USR-CURRENT',
    name: 'Current User',
    role: 'faculty',
    department: 'Computer Science & Engineering'
  },
  allowedExtensions,
  maxSizeBytes = 50 * 1024 * 1024, // 50MB default
  multiple = true,
  title = 'Upload Files & Attachments',
  subtitle = 'Drag and drop files here, or browse from your computer',
  onFileUploaded,
  onFileDeleted,
  className = ''
}) => {
  const [files, setFiles] = useState<StoredFileMetadata[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [activePreviewFile, setActivePreviewFile] = useState<StoredFileMetadata | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeMenuFileId, setActiveMenuFileId] = useState<string | null>(null);

  // Rename modal state
  const [renamingFile, setRenamingFile] = useState<StoredFileMetadata | null>(null);
  const [newFileName, setNewFileName] = useState('');

  // Replace version state
  const [replacingFile, setReplacingFile] = useState<StoredFileMetadata | null>(null);
  const [versionNote, setVersionNote] = useState('');

  // Delete confirmation
  const [deletingFile, setDeletingFile] = useState<StoredFileMetadata | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  // Context menu trigger
  const { openContextMenu } = useSmartContextMenu();

  // Load files for this module / recordId
  const loadFiles = useCallback(() => {
    try {
      const stored = fileStorageService.getFiles({
        module,
        recordId
      });
      setFiles(stored);
    } catch (err) {
      console.error('Failed to load module files', err);
    }
  }, [module, recordId]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const processFileList = async (fileList: FileList | File[]) => {
    setErrorMessage(null);
    const filesToUpload = Array.from(fileList);

    for (const rawFile of filesToUpload) {
      const ext = rawFile.name.split('.').pop()?.toLowerCase() as SupportedFileExtension;

      if (allowedExtensions && allowedExtensions.length > 0 && !allowedExtensions.includes(ext)) {
        setErrorMessage(
          `File type .${ext} is not accepted. Allowed formats: ${allowedExtensions.join(', ')}`
        );
        continue;
      }

      if (rawFile.size > maxSizeBytes) {
        setErrorMessage(
          `File "${rawFile.name}" exceeds the maximum limit of ${fileStorageService.formatFileSize(
            maxSizeBytes
          )}.`
        );
        continue;
      }

      // Check duplicates
      const isDuplicate = files.some(
        (f) => f.name.toLowerCase() === rawFile.name.toLowerCase()
      );
      if (isDuplicate) {
        const replace = window.confirm(
          `A file named "${rawFile.name}" already exists in this section. Upload as a new version?`
        );
        if (replace) {
          const target = files.find((f) => f.name.toLowerCase() === rawFile.name.toLowerCase())!;
          await handleReplaceFileExecution(target, rawFile, 'Auto version upload');
          continue;
        }
      }

      // Progress indication & IndexedDB storage
      const tempId = `temp_${Date.now()}_${Math.random()}`;
      setUploadProgress((prev) => ({ ...prev, [tempId]: 25 }));

      try {
        setUploadProgress((prev) => ({ ...prev, [tempId]: 65 }));
        const storedMeta = await fileStorageService.uploadFile(rawFile, {
          module,
          recordId,
          department,
          uploaderId: uploadedBy.id,
          uploaderName: uploadedBy.name,
          uploaderRole: uploadedBy.role
        });

        setUploadProgress((prev) => ({ ...prev, [tempId]: 100 }));
        setTimeout(() => {
          setUploadProgress((prev) => {
            const next = { ...prev };
            delete next[tempId];
            return next;
          });
        }, 800);

        loadFiles();
        if (onFileUploaded) onFileUploaded(storedMeta);
      } catch (err: any) {
        setErrorMessage(err.message || 'File upload failed');
        setUploadProgress((prev) => {
          const next = { ...prev };
          delete next[tempId];
          return next;
        });
      }
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFileList(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFileList(e.target.files);
      e.target.value = '';
    }
  };

  const handlePreview = (file: StoredFileMetadata) => {
    setActivePreviewFile(file);
    setIsPreviewOpen(true);
    setActiveMenuFileId(null);
  };

  const handleDownload = async (file: StoredFileMetadata) => {
    await fileStorageService.downloadFile(file);
    setActiveMenuFileId(null);
  };

  const handleOpenInNewTab = async (file: StoredFileMetadata) => {
    const url = await fileStorageService.getFileUrl(file.id);
    if (url) window.open(url, '_blank');
    setActiveMenuFileId(null);
  };

  const handleOpenInNewWindow = async (file: StoredFileMetadata) => {
    const url = await fileStorageService.getFileUrl(file.id);
    if (url) {
      window.open(
        url,
        `win_${file.id}`,
        'width=1000,height=800,menubar=no,toolbar=no,location=no,status=no'
      );
    }
    setActiveMenuFileId(null);
  };

  const handleCopyLink = (file: StoredFileMetadata) => {
    navigator.clipboard.writeText(`${window.location.origin}/?fileId=${file.id}`);
    alert(`File link copied to clipboard: ${file.name}`);
    setActiveMenuFileId(null);
  };

  const handleConfirmRename = async () => {
    if (!renamingFile || !newFileName.trim()) return;
    try {
      fileStorageService.renameFile(renamingFile.id, newFileName.trim());
      setRenamingFile(null);
      setNewFileName('');
      loadFiles();
    } catch (err: any) {
      alert(err.message || 'Failed to rename file');
    }
  };

  const handleReplaceFileExecution = async (
    targetFile: StoredFileMetadata,
    newRawFile: File,
    note?: string
  ) => {
    try {
      await fileStorageService.replaceFileVersion(targetFile.id, newRawFile, {
        uploaderId: uploadedBy.id,
        uploaderName: uploadedBy.name,
        comment: note || 'Updated file version'
      });
      setReplacingFile(null);
      setVersionNote('');
      loadFiles();
    } catch (err: any) {
      alert(err.message || 'Failed to update file version');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingFile) return;
    try {
      await fileStorageService.deleteFile(deletingFile.id);
      if (onFileDeleted) onFileDeleted(deletingFile.id);
      setDeletingFile(null);
      loadFiles();
    } catch (err: any) {
      alert(err.message || 'Failed to delete file');
    }
  };

  const getFileIcon = (file: StoredFileMetadata) => {
    if (file.extension === 'pdf') {
      return <FileText className="w-5 h-5 text-red-400" />;
    }
    if (file.category === 'image') {
      return <FileCheck className="w-5 h-5 text-purple-400" />;
    }
    if (['xls', 'xlsx', 'csv'].includes(file.extension)) {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    }
    if (['ppt', 'pptx'].includes(file.extension)) {
      return <Presentation className="w-5 h-5 text-amber-400" />;
    }
    if (file.category === 'text') {
      return <FileCode className="w-5 h-5 text-sky-400" />;
    }
    return <FileText className="w-5 h-5 text-emerald-400" />;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Dropzone Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center p-6 md:p-8 rounded-2xl border-2 border-dashed transition-all cursor-pointer group ${
          isDragging
            ? 'border-emerald-400 bg-emerald-950/40 scale-[1.01]'
            : 'border-slate-700/80 hover:border-emerald-500/50 bg-slate-900/60 hover:bg-slate-900/90'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          onChange={handleFileInputChange}
          className="hidden"
          accept={allowedExtensions ? allowedExtensions.map((e) => `.${e}`).join(',') : undefined}
        />

        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-950/50">
          <UploadCloud className="w-8 h-8" />
        </div>

        <h4 className="mt-3 text-sm md:text-base font-semibold text-slate-100 text-center">
          {title}
        </h4>
        <p className="mt-1 text-xs text-slate-400 text-center max-w-md">
          {subtitle}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-400">
          <span className="px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700">
            Max: {fileStorageService.formatFileSize(maxSizeBytes)}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700">
            {allowedExtensions
              ? allowedExtensions.join(', ').toUpperCase()
              : 'PDF, DOCX, XLSX, PPTX, JPG, PNG, CODE'}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-950/50 text-emerald-400 border border-emerald-500/30">
            Persistent IndexedDB Storage
          </span>
        </div>

        {/* Upload Progress bars */}
        {Object.entries(uploadProgress).map(([id, pct]) => (
          <div key={id} className="w-full max-w-xs mt-4">
            <div className="flex justify-between text-[11px] text-emerald-400 mb-1">
              <span>Storing binary blob...</span>
              <span>{pct}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-red-400 hover:text-red-200 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* PART 3: IMMEDIATE PERSISTENT FILE DISPLAY BELOW UPLOAD AREA */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
            <span>Uploaded Files & Attachments</span>
            <span className="px-2 py-0.2 rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[10px]">
              {files.length}
            </span>
          </h5>
          <span className="text-[11px] text-slate-500">
            Right-click any file for Smart Context Menu
          </span>
        </div>

        {files.length === 0 ? (
          <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/30 text-center text-xs text-slate-400">
            No files attached yet. Uploaded documents will persist here permanently.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {files.map((file) => (
              <div
                key={file.id}
                onContextMenu={(e) =>
                  openContextMenu(e, {
                    type: 'file',
                    file,
                    tabLabel: file.name
                  })
                }
                className="group relative flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-900 transition-all shadow-sm"
              >
                {/* File info and icon */}
                <div
                  className="flex items-center space-x-3 min-w-0 cursor-pointer flex-1"
                  onClick={() => handlePreview(file)}
                >
                  <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 group-hover:border-emerald-500/30 transition-colors shrink-0">
                    {getFileIcon(file)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="text-xs font-medium text-slate-200 truncate group-hover:text-emerald-300 transition-colors">
                        {file.name}
                      </p>
                      <span className="px-1.5 py-0.5 text-[9px] font-mono uppercase bg-slate-800 text-slate-300 rounded border border-slate-700 shrink-0">
                        {file.extension}
                      </span>
                      <span className="px-1.5 py-0.5 text-[9px] font-mono bg-emerald-950/80 text-emerald-400 rounded border border-emerald-500/30 shrink-0">
                        v{file.version}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5">
                      <span>{file.sizeFormatted}</span>
                      <span>•</span>
                      <span>{new Date(file.uploadTimestamp).toLocaleDateString()}</span>
                      <span>•</span>
                      <span className="truncate">by {file.uploaderName}</span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons & 3-Dot Menu */}
                <div className="flex items-center space-x-1 shrink-0 ml-2">
                  <button
                    onClick={() => handlePreview(file)}
                    title="Preview File"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDownload(file)}
                    title="Download"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  {/* 3-Dot Dropdown Menu */}
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveMenuFileId(activeMenuFileId === file.id ? null : file.id);
                      }}
                      title="File Options"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeMenuFileId === file.id && (
                      <div
                        className="absolute right-0 top-full mt-1 w-48 bg-slate-900 border border-emerald-500/30 rounded-xl shadow-2xl py-1 z-30 text-xs text-slate-200 animate-in fade-in zoom-in-95"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => handlePreview(file)}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Preview</span>
                        </button>
                        <button
                          onClick={() => handleOpenInNewTab(file)}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Open in New Tab</span>
                        </button>
                        <button
                          onClick={() => handleOpenInNewWindow(file)}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Open in New Window</span>
                        </button>
                        <button
                          onClick={() => handleDownload(file)}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Download</span>
                        </button>
                        <div className="my-1 border-t border-slate-800" />
                        <button
                          onClick={() => {
                            setRenamingFile(file);
                            setNewFileName(file.name);
                            setActiveMenuFileId(null);
                          }}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-300" />
                          <span>Rename File</span>
                        </button>
                        <button
                          onClick={() => {
                            setReplacingFile(file);
                            setActiveMenuFileId(null);
                            replaceInputRef.current?.click();
                          }}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
                          <span>Upload New Version</span>
                        </button>
                        <button
                          onClick={() => handleCopyLink(file)}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                        >
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                          <span>Copy Link</span>
                        </button>
                        <div className="my-1 border-t border-slate-800" />
                        <button
                          onClick={() => {
                            setDeletingFile(file);
                            setActiveMenuFileId(null);
                          }}
                          className="w-full px-3 py-2 flex items-center space-x-2 hover:bg-red-950/60 text-red-400 hover:text-red-300 transition-colors text-left"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                          <span>Delete File</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hidden input for Version Replacement */}
      <input
        ref={replaceInputRef}
        type="file"
        className="hidden"
        onChange={async (e) => {
          if (replacingFile && e.target.files && e.target.files[0]) {
            await handleReplaceFileExecution(replacingFile, e.target.files[0], versionNote);
            e.target.value = '';
          }
        }}
      />

      {/* Rename File Modal */}
      {renamingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl">
            <h4 className="text-sm font-semibold text-slate-100 flex items-center space-x-2 mb-3">
              <Edit2 className="w-4 h-4 text-emerald-400" />
              <span>Rename File</span>
            </h4>
            <label className="block text-xs text-slate-400 mb-1">New File Name</label>
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-emerald-500 outline-none"
              placeholder="e.g. updated_document.pdf"
            />
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => setRenamingFile(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRename}
                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
              >
                Save Name
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-slate-900 border border-red-500/30 rounded-2xl p-6 shadow-2xl">
            <h4 className="text-sm font-semibold text-red-400 flex items-center space-x-2 mb-2">
              <Trash2 className="w-4 h-4" />
              <span>Confirm File Deletion</span>
            </h4>
            <p className="text-xs text-slate-300">
              Are you sure you want to delete <strong className="text-white">{deletingFile.name}</strong>?
              This will remove the file binary from IndexedDB.
            </p>
            <div className="flex justify-end space-x-2 mt-5">
              <button
                onClick={() => setDeletingFile(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-red-600 hover:bg-red-500 text-white transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Preview Modal */}
      <FilePreviewModal
        file={activePreviewFile}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleDownload}
      />
    </div>
  );
};
