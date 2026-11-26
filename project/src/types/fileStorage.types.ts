// ==============================================================================
// SMART CAMPUS ERP — SYSTEM-WIDE FILE STORAGE & ATTACHMENT TYPES
// ==============================================================================

export type SupportedFileExtension =
  | 'pdf'
  | 'docx'
  | 'doc'
  | 'xlsx'
  | 'xls'
  | 'pptx'
  | 'ppt'
  | 'png'
  | 'jpg'
  | 'jpeg'
  | 'gif'
  | 'svg'
  | 'txt'
  | 'csv'
  | 'zip'
  | 'json';

export type FileCategory =
  | 'document'
  | 'spreadsheet'
  | 'presentation'
  | 'image'
  | 'text'
  | 'archive'
  | 'other';

export type FileModule =
  | 'assignments'
  | 'submissions'
  | 'study_materials'
  | 'student_profile'
  | 'faculty_profile'
  | 'examinations'
  | 'admissions'
  | 'circulars'
  | 'certificates'
  | 'placements'
  | 'fees'
  | 'general';

export interface StoredFileVersion {
  version: number;
  storageKey: string;
  sizeBytes: number;
  sizeFormatted: string;
  uploadTimestamp: string;
  uploaderId: string;
  uploaderName: string;
  comment?: string;
}

export interface StoredFileMetadata {
  id: string; // FILE-2026-xxxxx
  name: string; // Sanitized display name (e.g. CS601_Unit1_Lecture_Notes.pdf)
  originalName: string; // Raw uploaded name
  storageKey: string; // Object key in IndexedDB / Supabase
  mimeType: string;
  extension: SupportedFileExtension | string;
  category: FileCategory;
  sizeBytes: number;
  sizeFormatted: string;
  uploadTimestamp: string;
  uploaderId: string;
  uploaderName: string;
  uploaderRole: 'admin' | 'faculty' | 'student';
  module: FileModule;
  recordId?: string; // Associated assignment ID, student ID, course code, etc.
  department?: string; // CSE, IT, AIML, etc.
  version: number;
  versionHistory: StoredFileVersion[];
  status: 'uploaded' | 'processing' | 'failed';
  downloadCount: number;
  isConfidential?: boolean;
  tags?: string[];
  description?: string;
}

export interface FileQueryFilters {
  module?: FileModule | 'ALL';
  recordId?: string;
  department?: string | 'ALL';
  uploaderId?: string;
  uploaderRole?: 'admin' | 'faculty' | 'student';
  extension?: string | 'ALL';
  category?: FileCategory | 'ALL';
  search?: string;
  sortBy?: 'uploadTimestamp' | 'name' | 'sizeBytes' | 'downloadCount';
  sortOrder?: 'asc' | 'desc';
}

export interface FileUploadProgress {
  fileId: string;
  fileName: string;
  progressPercent: number;
  status: 'uploading' | 'completed' | 'error' | 'cancelled';
  errorMessage?: string;
}

export interface FileStorageAnalytics {
  totalFiles: number;
  totalSizeBytes: number;
  totalSizeFormatted: string;
  storageByDepartment: Array<{ department: string; count: number; sizeBytes: number; sizeFormatted: string }>;
  storageByModule: Array<{ module: string; count: number; sizeBytes: number; sizeFormatted: string }>;
  storageByExtension: Array<{ extension: string; count: number; sizeBytes: number; sizeFormatted: string }>;
  recentUploads: StoredFileMetadata[];
  largestFiles: StoredFileMetadata[];
}
