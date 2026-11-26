// ==============================================================================
// SMART CAMPUS ERP — SYSTEM-WIDE PERSISTENT FILE STORAGE SERVICE
// Backed by native IndexedDB for binary storage + localStorage for metadata
// Complete offline persistence, versioning, search, analytics & preview support
// ==============================================================================

import type {
  StoredFileMetadata,
  StoredFileVersion,
  FileQueryFilters,
  FileStorageAnalytics,
  FileCategory,
  FileModule,
  SupportedFileExtension,
} from '@/types/fileStorage.types';

const DB_NAME = 'SmartCampusFileStore_v1';
const DB_VERSION = 1;
const BLOB_STORE = 'file_blobs';
const STORAGE_META_KEY = 'smart_campus_file_metadata_v1';
const SEED_FLAG_KEY = 'smart_campus_files_seeded_v1';

function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function determineCategory(ext: string, mime: string): FileCategory {
  const e = ext.toLowerCase();
  if (['pdf', 'doc', 'docx', 'odt'].includes(e) || mime.includes('pdf') || mime.includes('word')) return 'document';
  if (['xls', 'xlsx', 'csv'].includes(e) || mime.includes('sheet') || mime.includes('excel')) return 'spreadsheet';
  if (['ppt', 'pptx'].includes(e) || mime.includes('presentation') || mime.includes('powerpoint')) return 'presentation';
  if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp'].includes(e) || mime.startsWith('image/')) return 'image';
  if (['txt', 'json', 'md', 'html', 'js', 'ts', 'py', 'java', 'c', 'cpp'].includes(e) || mime.startsWith('text/')) return 'text';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(e)) return 'archive';
  return 'other';
}

function sanitizeFileName(name: string): string {
  return (name || 'unnamed_file').replace(/[^a-zA-Z0-9._\s-]/g, '_').trim();
}

class FileStorageService {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private metadataCache: StoredFileMetadata[] = [];
  private isInitialized = false;
  private memoryBlobs = new Map<string, Blob>();

  constructor() {
    this.initDatabase().catch(() => {
      // IndexedDB might not be available in headless test environments; memory fallback used
    });
    this.loadMetadata();
    this.ensureSeededData().catch(() => {});
  }

  private initDatabase(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB not supported in this environment'));
        return;
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(BLOB_STORE)) {
          db.createObjectStore(BLOB_STORE);
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        console.error('IndexedDB open error:', request.error);
        reject(request.error);
      };
    });

    return this.dbPromise;
  }

  private loadMetadata(): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_META_KEY);
      if (raw) {
        this.metadataCache = JSON.parse(raw);
      } else {
        this.metadataCache = [];
      }
      this.isInitialized = true;
    } catch (e) {
      console.warn('Failed to parse file metadata from storage:', e);
      this.metadataCache = [];
    }
  }

  private saveMetadata(): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_META_KEY, JSON.stringify(this.metadataCache));
      if (typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('smart_campus_files_updated', { detail: { count: this.metadataCache.length } }));
      }
    } catch (e) {
      console.error('Error saving file metadata:', e);
    }
  }

  // Save blob to IndexedDB (with in-memory fallback)
  private async storeBlob(storageKey: string, blob: Blob): Promise<void> {
    this.memoryBlobs.set(storageKey, blob);
    try {
      const db = await this.initDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(BLOB_STORE, 'readwrite');
        const store = tx.objectStore(BLOB_STORE);
        const req = store.put(blob, storageKey);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch {
      // In-memory fallback is active
    }
  }

  // Retrieve blob from IndexedDB (with in-memory fallback)
  public async getFileBlob(storageKey: string): Promise<Blob | null> {
    try {
      const db = await this.initDatabase();
      return new Promise((resolve) => {
        const tx = db.transaction(BLOB_STORE, 'readonly');
        const store = tx.objectStore(BLOB_STORE);
        const req = store.get(storageKey);
        req.onsuccess = () => {
          const res = (req.result as Blob) || this.memoryBlobs.get(storageKey) || null;
          resolve(res);
        };
        req.onerror = () => resolve(this.memoryBlobs.get(storageKey) || null);
      });
    } catch {
      return this.memoryBlobs.get(storageKey) || null;
    }
  }

  // Delete blob from IndexedDB (with in-memory fallback)
  private async deleteBlob(storageKey: string): Promise<void> {
    this.memoryBlobs.delete(storageKey);
    try {
      const db = await this.initDatabase();
      return new Promise((resolve) => {
        const tx = db.transaction(BLOB_STORE, 'readwrite');
        const store = tx.objectStore(BLOB_STORE);
        const req = store.delete(storageKey);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
      });
    } catch {
      // In-memory removed
    }
  }

  // Seed sample files if none exist
  private async ensureSeededData(): Promise<void> {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    try {
      const isSeeded = localStorage.getItem(SEED_FLAG_KEY);
      if (isSeeded && this.metadataCache.length > 0) return;
    } catch {
      return;
    }

    const initialFiles: Array<{
      id: string;
      name: string;
      mimeType: string;
      extension: string;
      sizeBytes: number;
      module: FileModule;
      recordId?: string;
      department?: string;
      uploaderName: string;
      uploaderRole: 'admin' | 'faculty' | 'student';
      content: string;
    }> = [
      {
        id: 'FILE-2026-0001',
        name: 'CS601_Unit1_Cloud_Virtualization_Architecture.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 2450000,
        module: 'study_materials',
        recordId: 'CS601',
        department: 'CSE',
        uploaderName: 'Dr. K. Srinivas Rao',
        uploaderRole: 'faculty',
        content: '%PDF-1.4\n1 0 obj\n<< /Title (CS601 Cloud Virtualization Architecture) /Author (Dr. K. Srinivas Rao) >>\nendobj\n%%EOF',
      },
      {
        id: 'FILE-2026-0002',
        name: 'CS602_Transformer_Attention_Mechanisms_Notes.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 3150000,
        module: 'study_materials',
        recordId: 'CS602',
        department: 'AIML',
        uploaderName: 'Prof. Ananya Sen',
        uploaderRole: 'faculty',
        content: '%PDF-1.4\n1 0 obj\n<< /Title (CS602 Transformer Attention Mechanisms) >>\nendobj\n%%EOF',
      },
      {
        id: 'FILE-2026-0003',
        name: 'Distributed_Raft_Consensus_Assignment_Solution.docx',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        extension: 'docx',
        sizeBytes: 1240000,
        module: 'submissions',
        recordId: 'asg-01',
        department: 'CSE',
        uploaderName: 'Saiteja Ginne',
        uploaderRole: 'student',
        content: 'Distributed Raft Consensus Protocol Implementation Specification & Leader Election Audit',
      },
      {
        id: 'FILE-2026-0004',
        name: 'Saiteja_Ginne_Master_ATS96_Resume.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 890000,
        module: 'placements',
        recordId: 'SC20260001',
        department: 'CSE',
        uploaderName: 'Saiteja Ginne',
        uploaderRole: 'student',
        content: '%PDF-1.4\n1 0 obj\n<< /Title (Saiteja Ginne Resume - ATS 96) >>\nendobj\n%%EOF',
      },
      {
        id: 'FILE-2026-0005',
        name: 'University_Spring2027_Fee_Receipt_Tuition.pdf',
        mimeType: 'application/pdf',
        extension: 'pdf',
        sizeBytes: 420000,
        module: 'fees',
        recordId: 'SC20260001',
        department: 'CSE',
        uploaderName: 'Office of Bursar',
        uploaderRole: 'admin',
        content: '%PDF-1.4\n1 0 obj\n<< /Title (Smart Campus University Official Bursar Fee Receipt) >>\nendobj\n%%EOF',
      },
      {
        id: 'FILE-2026-0006',
        name: 'Institutional_NAAC_SSR_Evidence_Audit.xlsx',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        extension: 'xlsx',
        sizeBytes: 1850000,
        module: 'circulars',
        recordId: 'NAAC-2026',
        department: 'ALL',
        uploaderName: 'University Registrar',
        uploaderRole: 'admin',
        content: 'Criteria 1-7 Metric Scores, Student Enrolment Data, Faculty Ratios',
      },
    ];

    for (const item of initialFiles) {
      const storageKey = `seeded_${item.id}_${item.name}`;
      const blob = new Blob([item.content], { type: item.mimeType });
      try {
        await this.storeBlob(storageKey, blob);
        const meta: StoredFileMetadata = {
          id: item.id,
          name: item.name,
          originalName: item.name,
          storageKey,
          mimeType: item.mimeType,
          extension: item.extension,
          category: determineCategory(item.extension, item.mimeType),
          sizeBytes: item.sizeBytes,
          sizeFormatted: formatBytes(item.sizeBytes),
          uploadTimestamp: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 5)).toISOString(),
          uploaderId: 'USR-SEED',
          uploaderName: item.uploaderName,
          uploaderRole: item.uploaderRole,
          module: item.module,
          recordId: item.recordId,
          department: item.department,
          version: 1,
          versionHistory: [],
          status: 'uploaded',
          downloadCount: Math.floor(Math.random() * 18) + 2,
        };
        this.metadataCache.push(meta);
      } catch (err) {
        console.warn('Could not seed initial blob for file:', item.name, err);
      }
    }

    this.saveMetadata();
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SEED_FLAG_KEY, 'true');
      }
    } catch {}
  }

  // UPLOAD FILE
  public async uploadFile(
    file: File,
    options: {
      module: FileModule;
      recordId?: string;
      department?: string;
      uploaderId: string;
      uploaderName: string;
      uploaderRole: 'admin' | 'faculty' | 'student';
      tags?: string[];
      description?: string;
      isConfidential?: boolean;
    }
  ): Promise<StoredFileMetadata> {
    const cleanName = sanitizeFileName(file.name);
    const ext = cleanName.split('.').pop()?.toLowerCase() || 'bin';
    const fileId = `FILE-${new Date().getFullYear()}-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`;
    const storageKey = `storage_${options.module}_${fileId}_${cleanName}`;

    // 1. Store actual binary Blob in IndexedDB
    await this.storeBlob(storageKey, file);

    // 2. Create structured metadata
    const metadata: StoredFileMetadata = {
      id: fileId,
      name: cleanName,
      originalName: file.name,
      storageKey,
      mimeType: file.type || 'application/octet-stream',
      extension: ext,
      category: determineCategory(ext, file.type),
      sizeBytes: file.size,
      sizeFormatted: formatBytes(file.size),
      uploadTimestamp: new Date().toISOString(),
      uploaderId: options.uploaderId,
      uploaderName: options.uploaderName,
      uploaderRole: options.uploaderRole,
      module: options.module,
      recordId: options.recordId,
      department: options.department || 'ALL',
      version: 1,
      versionHistory: [],
      status: 'uploaded',
      downloadCount: 0,
      tags: options.tags || [],
      description: options.description,
      isConfidential: options.isConfidential,
    };

    this.metadataCache.unshift(metadata);
    this.saveMetadata();

    return metadata;
  }

  // REPLACE FILE / NEW VERSION
  public async replaceFileVersion(
    fileId: string,
    newFile: File,
    uploader: { uploaderId: string; uploaderName: string; comment?: string }
  ): Promise<StoredFileMetadata> {
    const existingIndex = this.metadataCache.findIndex((f) => f.id === fileId);
    if (existingIndex === -1) {
      throw new Error('File not found to update version.');
    }

    const existing = this.metadataCache[existingIndex];
    const newVersionNum = existing.version + 1;
    const cleanName = sanitizeFileName(newFile.name);
    const newStorageKey = `storage_${existing.module}_${existing.id}_v${newVersionNum}_${cleanName}`;

    // Store new blob in IndexedDB
    await this.storeBlob(newStorageKey, newFile);

    // Archive current version to version history
    const archiveVersion: StoredFileVersion = {
      version: existing.version,
      storageKey: existing.storageKey,
      sizeBytes: existing.sizeBytes,
      sizeFormatted: existing.sizeFormatted,
      uploadTimestamp: existing.uploadTimestamp,
      uploaderId: existing.uploaderId,
      uploaderName: existing.uploaderName,
      comment: uploader.comment || `Superseded by v${newVersionNum}`,
    };

    const updated: StoredFileMetadata = {
      ...existing,
      name: cleanName,
      originalName: newFile.name,
      storageKey: newStorageKey,
      sizeBytes: newFile.size,
      sizeFormatted: formatBytes(newFile.size),
      mimeType: newFile.type || existing.mimeType,
      extension: cleanName.split('.').pop()?.toLowerCase() || existing.extension,
      category: determineCategory(newFile.name.split('.').pop() || '', newFile.type),
      uploadTimestamp: new Date().toISOString(),
      uploaderId: uploader.uploaderId,
      uploaderName: uploader.uploaderName,
      version: newVersionNum,
      versionHistory: [archiveVersion, ...existing.versionHistory],
    };

    this.metadataCache[existingIndex] = updated;
    this.saveMetadata();

    return updated;
  }

  // GET FILES BY QUERY
  public getFiles(filters?: FileQueryFilters): StoredFileMetadata[] {
    let list = [...this.metadataCache];

    if (filters?.module && filters.module !== 'ALL') {
      list = list.filter((f) => f.module === filters.module);
    }

    if (filters?.recordId) {
      list = list.filter((f) => f.recordId === filters.recordId);
    }

    if (filters?.department && filters.department !== 'ALL') {
      list = list.filter((f) => f.department === filters.department || f.department === 'ALL');
    }

    if (filters?.uploaderId) {
      list = list.filter((f) => f.uploaderId === filters.uploaderId);
    }

    if (filters?.uploaderRole) {
      list = list.filter((f) => f.uploaderRole === filters.uploaderRole);
    }

    if (filters?.category && filters.category !== 'ALL') {
      list = list.filter((f) => f.category === filters.category);
    }

    if (filters?.extension && filters.extension !== 'ALL') {
      list = list.filter((f) => f.extension.toLowerCase() === filters.extension?.toLowerCase());
    }

    if (filters?.search && filters.search.trim().length > 0) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.uploaderName.toLowerCase().includes(q) ||
          f.extension.toLowerCase().includes(q) ||
          (f.tags && f.tags.some((t) => t.toLowerCase().includes(q))) ||
          (f.department && f.department.toLowerCase().includes(q))
      );
    }

    // Sorting
    const sortBy = filters?.sortBy || 'uploadTimestamp';
    const sortOrder = filters?.sortOrder || 'desc';

    list.sort((a, b) => {
      let valA: any = a[sortBy];
      let valB: any = b[sortBy];

      if (sortBy === 'uploadTimestamp') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }

  // GET SINGLE FILE
  public getFileById(id: string): StoredFileMetadata | null {
    return this.metadataCache.find((f) => f.id === id) || null;
  }

  // DELETE FILE
  public async deleteFile(id: string): Promise<boolean> {
    const file = this.getFileById(id);
    if (!file) return false;

    // Delete active blob
    await this.deleteBlob(file.storageKey);

    // Delete archived versions blobs if any
    for (const v of file.versionHistory) {
      await this.deleteBlob(v.storageKey);
    }

    this.metadataCache = this.metadataCache.filter((f) => f.id !== id);
    this.saveMetadata();
    return true;
  }

  // RENAME FILE
  public renameFile(id: string, newName: string): StoredFileMetadata {
    const file = this.getFileById(id);
    if (!file) throw new Error('File not found');

    const clean = sanitizeFileName(newName);
    file.name = clean;
    this.saveMetadata();
    return file;
  }

  // INCREMENT DOWNLOAD COUNT
  public recordDownload(id: string): void {
    const file = this.getFileById(id);
    if (file) {
      file.downloadCount += 1;
      this.saveMetadata();
    }
  }

  // GET SECURE BROWSER PREVIEW / DOWNLOAD URL
  public async getFileUrl(idOrKey: string): Promise<string> {
    const file = this.getFileById(idOrKey);
    const key = file ? file.storageKey : idOrKey;
    const blob = await this.getFileBlob(key);
    if (!blob) {
      // Return a generated fallback SVG or document data uri
      return 'data:text/plain;charset=utf-8,Document%20preview%20generated%20from%20Smart%20Campus%20ERP';
    }
    return URL.createObjectURL(blob);
  }

  public formatFileSize(bytes: number): string {
    return formatBytes(bytes);
  }

  public revokeFileUrl(url: string): void {
    try {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    } catch {
      // Ignore URL revocation exceptions
    }
  }

  // TRIGGER SECURE DOWNLOAD
  public async downloadFile(file: StoredFileMetadata): Promise<void> {
    const blob = await this.getFileBlob(file.storageKey);
    this.recordDownload(file.id);

    const link = document.createElement('a');
    if (blob) {
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else {
      // Fallback
      const textBlob = new Blob([`Smart Campus Document: ${file.name}\nSize: ${file.sizeFormatted}\nUploaded by: ${file.uploaderName}`], {
        type: file.mimeType || 'text/plain',
      });
      const url = URL.createObjectURL(textBlob);
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  // STORAGE ANALYTICS
  public getStorageAnalytics(): FileStorageAnalytics {
    const totalFiles = this.metadataCache.length;
    const totalSizeBytes = this.metadataCache.reduce((sum, f) => sum + f.sizeBytes, 0);

    // By Department
    const deptMap = new Map<string, { count: number; sizeBytes: number }>();
    this.metadataCache.forEach((f) => {
      const dept = f.department || 'General';
      const cur = deptMap.get(dept) || { count: 0, sizeBytes: 0 };
      cur.count += 1;
      cur.sizeBytes += f.sizeBytes;
      deptMap.set(dept, cur);
    });

    const storageByDepartment = Array.from(deptMap.entries()).map(([department, data]) => ({
      department,
      count: data.count,
      sizeBytes: data.sizeBytes,
      sizeFormatted: formatBytes(data.sizeBytes),
    }));

    // By Module
    const modMap = new Map<string, { count: number; sizeBytes: number }>();
    this.metadataCache.forEach((f) => {
      const mod = f.module || 'general';
      const cur = modMap.get(mod) || { count: 0, sizeBytes: 0 };
      cur.count += 1;
      cur.sizeBytes += f.sizeBytes;
      modMap.set(mod, cur);
    });

    const storageByModule = Array.from(modMap.entries()).map(([module, data]) => ({
      module,
      count: data.count,
      sizeBytes: data.sizeBytes,
      sizeFormatted: formatBytes(data.sizeBytes),
    }));

    // By Extension
    const extMap = new Map<string, { count: number; sizeBytes: number }>();
    this.metadataCache.forEach((f) => {
      const ext = f.extension?.toUpperCase() || 'OTHER';
      const cur = extMap.get(ext) || { count: 0, sizeBytes: 0 };
      cur.count += 1;
      cur.sizeBytes += f.sizeBytes;
      extMap.set(ext, cur);
    });

    const storageByExtension = Array.from(extMap.entries()).map(([extension, data]) => ({
      extension,
      count: data.count,
      sizeBytes: data.sizeBytes,
      sizeFormatted: formatBytes(data.sizeBytes),
    }));

    // Recent Uploads
    const recentUploads = [...this.metadataCache]
      .sort((a, b) => new Date(b.uploadTimestamp).getTime() - new Date(a.uploadTimestamp).getTime())
      .slice(0, 8);

    // Largest Files
    const largestFiles = [...this.metadataCache]
      .sort((a, b) => b.sizeBytes - a.sizeBytes)
      .slice(0, 8);

    return {
      totalFiles,
      totalSizeBytes,
      totalSizeFormatted: formatBytes(totalSizeBytes),
      storageByDepartment,
      storageByModule,
      storageByExtension,
      recentUploads,
      largestFiles,
    };
  }
}

export const fileStorageService = new FileStorageService();
