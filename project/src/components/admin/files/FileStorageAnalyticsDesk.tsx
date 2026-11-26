import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileCheck,
  FileCode,
  Search,
  Filter,
  Download,
  Eye,
  Trash2,
  RefreshCw,
  PieChart,
  BarChart3,
  Layers,
  Calendar,
  User,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import {
  FileStorageAnalytics,
  StoredFileMetadata,
  FileModule,
  SupportedFileExtension
} from '../../../types/fileStorage.types';
import { fileStorageService } from '../../../services/fileStorageService';
import { FilePreviewModal } from '../../files/FilePreviewModal';
import { SmartFileUploader } from '../../files/SmartFileUploader';
import { useSmartContextMenu } from '../../contextmenu/SmartContextMenu';

export const FileStorageAnalyticsDesk: React.FC = () => {
  const [analytics, setAnalytics] = useState<FileStorageAnalytics | null>(null);
  const [files, setFiles] = useState<StoredFileMetadata[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedDepartment, setSelectedDepartment] = useState<string>('all');
  const [selectedExtension, setSelectedExtension] = useState<string>('all');
  const [activePreviewFile, setActivePreviewFile] = useState<StoredFileMetadata | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'allFiles' | 'uploadManager'>('overview');

  const { openContextMenu } = useSmartContextMenu();

  const loadData = () => {
    setIsLoading(true);
    try {
      const stats = fileStorageService.getStorageAnalytics();
      setAnalytics(stats);
      const allFiles = fileStorageService.getFiles({});
      setFiles(allFiles);
    } catch (err) {
      console.error('Error loading file storage analytics', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePreview = (file: StoredFileMetadata) => {
    setActivePreviewFile(file);
    setIsPreviewOpen(true);
  };

  const handleDownload = async (file: StoredFileMetadata) => {
    await fileStorageService.downloadFile(file);
  };

  const handleDelete = async (file: StoredFileMetadata) => {
    if (confirm(`Are you sure you want to delete "${file.name}"?`)) {
      await fileStorageService.deleteFile(file.id);
      loadData();
    }
  };

  const filteredFiles = files.filter((file) => {
    const matchesSearch =
      file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.uploaderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (file.department || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesModule = selectedModule === 'all' || file.module === selectedModule;
    const matchesDept = selectedDepartment === 'all' || file.department === selectedDepartment;
    const matchesExt = selectedExtension === 'all' || file.extension === selectedExtension;
    return matchesSearch && matchesModule && matchesDept && matchesExt;
  });

  const getFileIcon = (ext: string) => {
    if (ext === 'pdf') return <FileText className="w-4 h-4 text-red-400" />;
    if (['jpg', 'jpeg', 'png', 'webp', 'svg', 'gif'].includes(ext)) {
      return <FileCheck className="w-4 h-4 text-purple-400" />;
    }
    if (['xls', 'xlsx', 'csv'].includes(ext)) {
      return <FileSpreadsheet className="w-4 h-4 text-emerald-400" />;
    }
    if (['ppt', 'pptx'].includes(ext)) {
      return <Presentation className="w-4 h-4 text-amber-400" />;
    }
    if (['js', 'ts', 'tsx', 'py', 'java', 'sql', 'json', 'txt', 'html'].includes(ext)) {
      return <FileCode className="w-4 h-4 text-sky-400" />;
    }
    return <FileText className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-950/40">
            <HardDrive className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xl md:text-2xl font-bold text-slate-100">
                File Storage & Attachment Console
              </h2>
              <span className="px-2.5 py-0.5 text-xs font-mono rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                IndexedDB Persistent Engine
              </span>
            </div>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Centralized binary repository audit, quota tracking, version history and security verification.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadData}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center space-x-2 transition-colors border border-slate-700"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 text-xs font-medium rounded-xl transition-all ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Storage Analytics & Distribution
        </button>
        <button
          onClick={() => setActiveTab('allFiles')}
          className={`px-4 py-2 text-xs font-medium rounded-xl transition-all ${
            activeTab === 'allFiles'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          All Managed Files ({files.length})
        </button>
        <button
          onClick={() => setActiveTab('uploadManager')}
          className={`px-4 py-2 text-xs font-medium rounded-xl transition-all ${
            activeTab === 'uploadManager'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
          }`}
        >
          Administrative Direct Uploader
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && analytics && (
        <div className="space-y-6">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
              <span className="text-xs text-slate-400 font-medium">Total Storage Used</span>
              <div className="flex items-baseline space-x-2 mt-2">
                <span className="text-2xl font-bold text-emerald-400">
                  {analytics.totalSizeFormatted}
                </span>
                <span className="text-xs text-slate-500">persistent store</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{
                    width: `${Math.min(
                      (analytics.totalSizeBytes / (50 * 1024 * 1024)) * 100,
                      100
                    )}%`
                  }}
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
              <span className="text-xs text-slate-400 font-medium">Total Files Managed</span>
              <div className="flex items-baseline space-x-2 mt-2">
                <span className="text-2xl font-bold text-slate-100">{analytics.totalFiles}</span>
                <span className="text-xs text-emerald-400">Blobs Saved</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                Across Admin, Faculty & Student portals
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
              <span className="text-xs text-slate-400 font-medium">Average File Size</span>
              <div className="flex items-baseline space-x-2 mt-2">
                <span className="text-2xl font-bold text-amber-400">
                  {fileStorageService.formatFileSize(
                    analytics.totalFiles > 0
                      ? analytics.totalSizeBytes / analytics.totalFiles
                      : 0
                  )}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">Optimal chunking performance</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
              <span className="text-xs text-slate-400 font-medium">Integrity & Storage Engine</span>
              <div className="flex items-center space-x-2 mt-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-base font-bold text-slate-100">SmartCampusFileStore_v1</span>
              </div>
              <p className="text-[11px] text-emerald-400/80 mt-2">IndexedDB Binary Blobs Active</p>
            </div>
          </div>

          {/* Breakdown Grids */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Department Breakdown */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  <span>By Department</span>
                </h3>
              </div>
              <div className="space-y-3">
                {analytics.storageByDepartment.map((item) => {
                  const pct = Math.round((item.count / (analytics.totalFiles || 1)) * 100);
                  return (
                    <div key={item.department} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 truncate max-w-[180px]">{item.department}</span>
                        <span className="text-slate-400 font-mono">
                          {item.count} files ({item.sizeFormatted})
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Module Breakdown */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span>By Functional Module</span>
                </h3>
              </div>
              <div className="space-y-3">
                {analytics.storageByModule.map((item) => {
                  const pct = Math.round((item.count / (analytics.totalFiles || 1)) * 100);
                  return (
                    <div key={item.module} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 capitalize">
                          {item.module.replace('_', ' ')}
                        </span>
                        <span className="text-slate-400 font-mono">
                          {item.count} ({item.sizeFormatted})
                        </span>
                      </div>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-teal-500 h-full rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Extension Breakdown */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  <span>By File Format</span>
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {analytics.storageByExtension.map((item) => (
                  <div
                    key={item.extension}
                    className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-2">
                      {getFileIcon(item.extension)}
                      <span className="text-xs font-mono uppercase text-slate-300">{item.extension}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Largest Files Table */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md space-y-4">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center space-x-2">
              <HardDrive className="w-4 h-4 text-emerald-400" />
              <span>Largest Files in Storage</span>
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-medium">
                  <tr>
                    <th className="px-4 py-3">File Name</th>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Uploaded</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {analytics.largestFiles.map((file) => (
                    <tr
                      key={file.id}
                      onContextMenu={(e) =>
                        openContextMenu(e, {
                          type: 'file',
                          file,
                          tabLabel: file.name
                        })
                      }
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-slate-200 flex items-center space-x-2">
                        {getFileIcon(file.extension)}
                        <span className="truncate max-w-xs">{file.name}</span>
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-400">
                        {file.module.replace('_', ' ')}
                      </td>
                      <td className="px-4 py-3 text-slate-400">{file.department}</td>
                      <td className="px-4 py-3 font-mono text-emerald-400">
                        {file.sizeFormatted}
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {new Date(file.uploadTimestamp).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center space-x-2">
                          <button
                            onClick={() => handlePreview(file)}
                            className="p-1 rounded text-slate-400 hover:text-emerald-400"
                            title="Preview"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(file)}
                            className="p-1 rounded text-slate-400 hover:text-emerald-400"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(file)}
                            className="p-1 rounded text-slate-400 hover:text-red-400"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ALL MANAGED FILES TAB */}
      {activeTab === 'allFiles' && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-900 border border-slate-800">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search files, uploader, dept..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <select
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:border-emerald-500 outline-none"
              >
                <option value="all">All Modules</option>
                <option value="study_materials">Study Materials</option>
                <option value="assignments">Assignments</option>
                <option value="submissions">Submissions</option>
                <option value="circulars">Circulars & NAAC Evidence</option>
                <option value="fees">Fees & Receipts</option>
                <option value="placements">Placements</option>
              </select>
            </div>
            <div>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:border-emerald-500 outline-none"
              >
                <option value="all">All Departments</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="MECH">MECH</option>
                <option value="CIVIL">CIVIL</option>
                <option value="IT">IT</option>
                <option value="ALL">University Central / All</option>
              </select>
            </div>
            <div>
              <select
                value={selectedExtension}
                onChange={(e) => setSelectedExtension(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:border-emerald-500 outline-none"
              >
                <option value="all">All Extensions</option>
                <option value="pdf">PDF</option>
                <option value="docx">DOCX</option>
                <option value="xlsx">XLSX</option>
                <option value="pptx">PPTX</option>
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
                <option value="py">Python (.py)</option>
              </select>
            </div>
          </div>

          {/* Files List */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-medium">
                  <tr>
                    <th className="px-4 py-3">File Name</th>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Uploader</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredFiles.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                        No files matching the specified criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredFiles.map((file) => (
                      <tr
                        key={file.id}
                        onContextMenu={(e) =>
                          openContextMenu(e, {
                            type: 'file',
                            file,
                            tabLabel: file.name
                          })
                        }
                        className="hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-slate-200 flex items-center space-x-2">
                          {getFileIcon(file.extension)}
                          <span className="truncate max-w-xs">{file.name}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-800 text-slate-300 border border-slate-700">
                            v{file.version}
                          </span>
                        </td>
                        <td className="px-4 py-3 capitalize text-slate-400">
                          {file.module.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3 text-slate-400">{file.department}</td>
                        <td className="px-4 py-3 font-mono text-emerald-400">
                          {file.sizeFormatted}
                        </td>
                        <td className="px-4 py-3 text-slate-400">{file.uploaderName}</td>
                        <td className="px-4 py-3 text-slate-400">
                          {new Date(file.uploadTimestamp).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center space-x-2">
                            <button
                              onClick={() => handlePreview(file)}
                              className="p-1 rounded text-slate-400 hover:text-emerald-400"
                              title="Preview"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDownload(file)}
                              className="p-1 rounded text-slate-400 hover:text-emerald-400"
                              title="Download"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(file)}
                              className="p-1 rounded text-slate-400 hover:text-red-400"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DIRECT UPLOADER TAB */}
      {activeTab === 'uploadManager' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-200">
              Admin Direct Repository Upload
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Upload institutional files, syllabi, NAAC reports, policy handbooks, and system-wide documentation.
            </p>
          </div>
          <SmartFileUploader
            module="circulars"
            department="University Central Administration"
            uploadedBy={{
              id: 'ADMIN-SYS',
              name: 'University Registrar / Admin',
              role: 'admin',
              department: 'University Central'
            }}
            title="Upload Central University Documents"
            subtitle="Drag and drop circulars, accreditation archives, or institutional media here"
            onFileUploaded={() => loadData()}
            onFileDeleted={() => loadData()}
          />
        </div>
      )}

      {/* Global Preview Modal */}
      <FilePreviewModal
        file={activePreviewFile}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onDownload={handleDownload}
      />
    </div>
  );
};
