import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Copy,
  Check,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileCode,
  FileCheck,
  Maximize2,
  Minimize2,
  Info,
  Calendar,
  User,
  HardDrive
} from 'lucide-react';
import { StoredFileMetadata } from '../../types/fileStorage.types';
import { fileStorageService } from '../../services/fileStorageService';

interface FilePreviewModalProps {
  file: StoredFileMetadata | null;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: (file: StoredFileMetadata) => void;
}

export const FilePreviewModal: React.FC<FilePreviewModalProps> = ({
  file,
  isOpen,
  onClose,
  onDownload
}) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [textContent, setTextContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'details'>('preview');

  useEffect(() => {
    if (!isOpen || !file) {
      setBlobUrl(null);
      setTextContent(null);
      setIsLoading(false);
      setZoomLevel(100);
      setRotation(0);
      return;
    }

    setIsLoading(true);
    let activeUrl: string | null = null;

    const loadContent = async () => {
      try {
        const url = await fileStorageService.getFileUrl(file.id);
        if (url) {
          activeUrl = url;
          setBlobUrl(url);

          // If text-based file, fetch raw text for display
          if (
            file.category === 'text' ||
            ['txt', 'csv', 'json', 'md', 'xml', 'log', 'py', 'js', 'ts', 'html'].includes(file.extension)
          ) {
            try {
              const res = await fetch(url);
              const text = await res.text();
              setTextContent(text);
            } catch {
              setTextContent('Unable to parse raw text contents.');
            }
          }
        }
      } catch (err) {
        console.error('Failed to load file preview blob', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadContent();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (activeUrl) {
        fileStorageService.revokeFileUrl(activeUrl);
      }
    };
  }, [isOpen, file, onClose]);

  if (!isOpen || !file) return null;

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 25, 250));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 25, 50));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const handleReset = () => {
    setZoomLevel(100);
    setRotation(0);
  };

  const handleCopyText = () => {
    if (textContent) {
      navigator.clipboard.writeText(textContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload(file);
    } else {
      fileStorageService.downloadFile(file);
    }
  };

  const handleOpenInNewTab = () => {
    if (blobUrl) {
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleOpenInNewWindow = () => {
    if (blobUrl) {
      window.open(
        blobUrl,
        `preview_${file.id}`,
        'width=1000,height=800,menubar=no,toolbar=no,location=no,status=no'
      );
    }
  };

  const isImage = file.category === 'image';
  const isPdf = file.extension === 'pdf';
  const isText =
    file.category === 'text' ||
    ['txt', 'csv', 'json', 'md', 'xml', 'log', 'py', 'js', 'ts', 'html'].includes(file.extension);
  const isSpreadsheet = ['xls', 'xlsx', 'csv'].includes(file.extension);
  const isPresentation = ['ppt', 'pptx'].includes(file.extension);
  const isDoc = ['doc', 'docx'].includes(file.extension);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 md:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`relative flex flex-col bg-slate-900 border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 ${
          isFullscreen
            ? 'w-full h-full rounded-none border-none'
            : 'w-full max-w-5xl h-[90vh]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/90 border-b border-emerald-500/20 backdrop-blur-md">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shrink-0">
              {isPdf ? (
                <FileText className="w-5 h-5 text-red-400" />
              ) : isImage ? (
                <FileCheck className="w-5 h-5 text-purple-400" />
              ) : isSpreadsheet ? (
                <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              ) : isPresentation ? (
                <Presentation className="w-5 h-5 text-amber-400" />
              ) : isText ? (
                <FileCode className="w-5 h-5 text-sky-400" />
              ) : (
                <FileText className="w-5 h-5 text-emerald-400" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="text-sm md:text-base font-semibold text-slate-100 truncate">
                  {file.name}
                </h3>
                <span className="px-2 py-0.5 text-xs font-mono font-medium rounded uppercase bg-emerald-950/70 text-emerald-400 border border-emerald-500/30">
                  {file.extension}
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300 border border-slate-700">
                  v{file.version}
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate">
                {file.sizeFormatted} • Uploaded by {file.uploaderName} •{' '}
                {new Date(file.uploadTimestamp).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center space-x-1.5 md:space-x-2 shrink-0">
            {/* View Tabs */}
            <div className="hidden sm:flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-700/60 mr-2">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  activeTab === 'preview'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => setActiveTab('details')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
                  activeTab === 'details'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Details & History
              </button>
            </div>

            {/* Image & PDF Zoom Controls */}
            {(isImage || isPdf) && activeTab === 'preview' && (
              <div className="hidden md:flex items-center space-x-1 bg-slate-800/60 rounded-lg p-0.5 border border-slate-700/50">
                <button
                  onClick={handleZoomOut}
                  title="Zoom Out"
                  className="p-1.5 text-slate-300 hover:text-emerald-400 hover:bg-slate-700/50 rounded transition-colors"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono text-slate-300 px-1 min-w-[42px] text-center">
                  {zoomLevel}%
                </span>
                <button
                  onClick={handleZoomIn}
                  title="Zoom In"
                  className="p-1.5 text-slate-300 hover:text-emerald-400 hover:bg-slate-700/50 rounded transition-colors"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                {isImage && (
                  <button
                    onClick={handleRotate}
                    title="Rotate 90°"
                    className="p-1.5 text-slate-300 hover:text-emerald-400 hover:bg-slate-700/50 rounded transition-colors"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            {/* Open In New Tab */}
            <button
              onClick={handleOpenInNewTab}
              title="Open in New Tab"
              className="p-2 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-emerald-500/20"
            >
              <ExternalLink className="w-4 h-4" />
            </button>

            {/* Download */}
            <button
              onClick={handleDownload}
              title="Download File"
              className="p-2 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-emerald-500/20"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="p-2 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-emerald-500/20"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              title="Close Preview (Esc)"
              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-950/30 rounded-lg transition-colors border border-transparent hover:border-red-500/20 ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-auto bg-slate-950/60 p-4 flex flex-col items-center justify-center relative">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-400 rounded-full animate-spin" />
              <p className="text-sm font-medium text-slate-400">
                Loading file preview...
              </p>
            </div>
          ) : activeTab === 'details' ? (
            /* File Metadata & Version History */
            <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-xl p-6 text-slate-200 space-y-6">
              <div>
                <h4 className="text-base font-semibold text-emerald-400 flex items-center space-x-2">
                  <Info className="w-4 h-4" />
                  <span>File Information & Integrity</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">File Name</span>
                    <span className="font-mono text-slate-200 break-all">{file.name}</span>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">File ID & Key</span>
                    <span className="font-mono text-slate-200">{file.id}</span>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 flex items-center space-x-2">
                    <HardDrive className="w-4 h-4 text-emerald-400" />
                    <div>
                      <span className="text-slate-400 block">Size & Type</span>
                      <span className="text-slate-200">
                        {file.sizeFormatted} ({file.mimeType})
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 flex items-center space-x-2">
                    <User className="w-4 h-4 text-emerald-400" />
                    <div>
                      <span className="text-slate-400 block">Uploader</span>
                      <span className="text-slate-200">
                        {file.uploaderName} ({file.uploaderRole} • {file.department})
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800 flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <div>
                      <span className="text-slate-400 block">Uploaded At</span>
                      <span className="text-slate-200">
                        {new Date(file.uploadTimestamp).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Module / Department</span>
                    <span className="text-emerald-400 capitalize">
                      {file.module.replace('_', ' ')} • {file.department}
                    </span>
                  </div>
                </div>
              </div>

              {/* Version History Table */}
              <div>
                <h4 className="text-sm font-semibold text-slate-300 mb-3">
                  Version History ({file.versionHistory.length + 1} revisions)
                </h4>
                <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950/60">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 border-b border-slate-800 text-slate-400">
                      <tr>
                        <th className="px-3 py-2">Version</th>
                        <th className="px-3 py-2">Size</th>
                        <th className="px-3 py-2">Timestamp</th>
                        <th className="px-3 py-2">Updated By</th>
                        <th className="px-3 py-2">Change Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {/* Current Active Version */}
                      <tr className="bg-emerald-950/20 text-emerald-300">
                        <td className="px-3 py-2 font-mono font-semibold">
                          v{file.version} (Current)
                        </td>
                        <td className="px-3 py-2">{file.sizeFormatted}</td>
                        <td className="px-3 py-2">
                          {new Date(file.uploadTimestamp).toLocaleString()}
                        </td>
                        <td className="px-3 py-2">{file.uploaderName}</td>
                        <td className="px-3 py-2 italic text-emerald-400">
                          Active deployed revision
                        </td>
                      </tr>
                      {/* Past Archived Versions */}
                      {file.versionHistory.map((ver) => (
                        <tr key={ver.version} className="text-slate-400">
                          <td className="px-3 py-2 font-mono">v{ver.version}</td>
                          <td className="px-3 py-2">{ver.sizeFormatted}</td>
                          <td className="px-3 py-2">
                            {new Date(ver.uploadTimestamp).toLocaleString()}
                          </td>
                          <td className="px-3 py-2">{ver.uploaderName}</td>
                          <td className="px-3 py-2 italic text-slate-400">
                            {ver.comment || 'Historical version'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  onClick={handleOpenInNewWindow}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                >
                  Open in New Window
                </button>
                <button
                  onClick={handleDownload}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center space-x-1.5 shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download This File</span>
                </button>
              </div>
            </div>
          ) : isPdf ? (
            /* PDF Preview via Iframe */
            <div className="w-full h-full flex flex-col items-center justify-center">
              {blobUrl ? (
                <iframe
                  src={`${blobUrl}#toolbar=1&navpanes=0`}
                  title={file.name}
                  className="w-full h-full rounded-lg border border-slate-800 shadow-inner"
                  style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                />
              ) : (
                <p className="text-slate-400">PDF stream unavailable.</p>
              )}
            </div>
          ) : isImage ? (
            /* Image Preview */
            <div className="w-full h-full flex items-center justify-center overflow-auto p-4">
              {blobUrl ? (
                <img
                  src={blobUrl}
                  alt={file.name}
                  className="max-w-full max-h-full object-contain rounded-lg shadow-2xl transition-transform duration-200"
                  style={{
                    transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`
                  }}
                />
              ) : (
                <p className="text-slate-400">Image stream unavailable.</p>
              )}
            </div>
          ) : isText ? (
            /* Raw Code / Text / CSV Viewer */
            <div className="w-full h-full flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-slate-950/80 border-b border-slate-800 text-xs">
                <span className="text-slate-400 font-mono">
                  Displaying raw file stream ({file.extension.toUpperCase()})
                </span>
                <button
                  onClick={handleCopyText}
                  className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Raw Text</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="flex-1 p-4 font-mono text-xs text-emerald-300/90 overflow-auto whitespace-pre leading-relaxed select-text bg-slate-950/40">
                {textContent || 'Loading content...'}
              </pre>
            </div>
          ) : isSpreadsheet || isPresentation || isDoc ? (
            /* Office Document Card with Direct Actions */
            <div className="w-full max-w-lg bg-slate-900 border border-slate-800/80 rounded-2xl p-8 text-center shadow-2xl space-y-5">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                {isSpreadsheet ? (
                  <FileSpreadsheet className="w-10 h-10 text-emerald-400" />
                ) : isPresentation ? (
                  <Presentation className="w-10 h-10 text-amber-400" />
                ) : (
                  <FileText className="w-10 h-10 text-blue-400" />
                )}
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-100 break-words">{file.name}</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Document ({file.extension.toUpperCase()})
                </p>
                <div className="mt-4 inline-flex items-center space-x-2 text-xs bg-slate-950/70 px-3 py-1.5 rounded-full border border-slate-800 text-slate-300">
                  <span>Size: {file.sizeFormatted}</span>
                  <span>•</span>
                  <span>Version v{file.version}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/80 text-left text-xs text-slate-400 space-y-2">
                <div className="flex justify-between">
                  <span>Author / Uploader:</span>
                  <span className="text-slate-200 font-medium">{file.uploaderName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Department:</span>
                  <span className="text-slate-200 font-medium">{file.department}</span>
                </div>
                <div className="flex justify-between">
                  <span>Module:</span>
                  <span className="text-emerald-400 font-medium capitalize">
                    {file.module.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Storage Engine:</span>
                  <span className="text-slate-300 font-mono">IndexedDB Persistent Blob</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleDownload}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-emerald-950"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Document</span>
                </button>
                <button
                  onClick={handleOpenInNewTab}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center justify-center space-x-2 transition-colors border border-slate-700"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open in Tab</span>
                </button>
              </div>
            </div>
          ) : (
            /* Generic Binary File Preview */
            <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
              <div className="mx-auto w-16 h-16 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400">
                <FileText className="w-8 h-8" />
              </div>
              <h4 className="text-base font-semibold text-slate-200">{file.name}</h4>
              <p className="text-xs text-slate-400">
                Binary preview not directly renderable inline. Download the file to view with your system application.
              </p>
              <button
                onClick={handleDownload}
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center justify-center space-x-2 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download File ({file.sizeFormatted})</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-950/90 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-4">
            <span>
              Status: <span className="text-emerald-400">Saved in Local IndexedDB</span>
            </span>
            <span className="hidden sm:inline">
              MIME: <span className="font-mono text-slate-300">{file.mimeType}</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleReset}
              className="text-slate-400 hover:text-slate-200 hover:underline"
            >
              Reset View
            </button>
            <span>•</span>
            <button
              onClick={onClose}
              className="text-emerald-400 hover:text-emerald-300 font-medium hover:underline"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
