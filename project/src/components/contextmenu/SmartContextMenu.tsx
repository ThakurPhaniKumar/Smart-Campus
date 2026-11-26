import React, { useEffect, useRef, useState, createContext, useContext } from 'react';
import {
  ExternalLink,
  Layers,
  Star,
  Copy,
  Eye,
  Download,
  Edit2,
  Trash2,
  Info,
  RefreshCw,
  FolderOpen,
  User,
  Calendar,
  Check
} from 'lucide-react';
import { StoredFileMetadata } from '../../types/fileStorage.types';

export type ContextMenuType =
  | 'sidebar'
  | 'file'
  | 'student'
  | 'faculty'
  | 'calendar'
  | 'card'
  | 'general';

export interface ContextMenuTargetData {
  type: ContextMenuType;
  // Specific data payloads
  tabId?: string;
  tabLabel?: string;
  file?: StoredFileMetadata;
  recordId?: string;
  recordName?: string;
  recordSubtext?: string;
  calendarEvent?: {
    id: string;
    title: string;
    date: string;
    category?: string;
  };
  customActions?: Array<{
    label: string;
    icon?: React.ReactNode;
    action: () => void;
    destructive?: boolean;
    dividerBefore?: boolean;
  }>;
}

interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  data: ContextMenuTargetData | null;
}

interface SmartContextMenuContextType {
  openContextMenu: (e: React.MouseEvent, data: ContextMenuTargetData) => void;
  closeContextMenu: () => void;
}

const SmartContextMenuContext = createContext<SmartContextMenuContextType | null>(null);

export const useSmartContextMenu = () => {
  const context = useContext(SmartContextMenuContext);
  if (!context) {
    throw new Error('useSmartContextMenu must be used within a SmartContextMenuProvider');
  }
  return context;
};

interface SmartContextMenuProviderProps {
  children: React.ReactNode;
  onNavigateTab?: (tabId: string) => void;
  onPreviewFile?: (file: StoredFileMetadata) => void;
  onDownloadFile?: (file: StoredFileMetadata) => void;
  onDeleteFile?: (file: StoredFileMetadata) => void;
  onRenameFile?: (file: StoredFileMetadata) => void;
  onReplaceFile?: (file: StoredFileMetadata) => void;
  onViewRecord?: (recordId: string, type: 'student' | 'faculty') => void;
  onNotify?: (message: string) => void;
}

export const SmartContextMenuProvider: React.FC<SmartContextMenuProviderProps> = ({
  children,
  onNavigateTab,
  onPreviewFile,
  onDownloadFile,
  onDeleteFile,
  onRenameFile,
  onReplaceFile,
  onViewRecord,
  onNotify
}) => {
  const [state, setState] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    data: null
  });

  const [copied, setCopied] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const openContextMenu = (e: React.MouseEvent, data: ContextMenuTargetData) => {
    // Check if target is an editable element or if user has highlighted text
    const target = e.target as HTMLElement;
    const isInput =
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable ||
      ((window.getSelection()?.toString()?.length ?? 0) > 0);

    if (isInput) {
      // Allow browser native menu
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    // Viewport collision calculation
    const menuWidth = 240;
    const menuHeight = 320;
    let posX = e.clientX;
    let posY = e.clientY;

    if (posX + menuWidth > window.innerWidth) {
      posX = window.innerWidth - menuWidth - 12;
    }
    if (posY + menuHeight > window.innerHeight) {
      posY = window.innerHeight - menuHeight - 12;
    }

    setState({
      isOpen: true,
      x: Math.max(10, posX),
      y: Math.max(10, posY),
      data
    });
  };

  const closeContextMenu = () => {
    setState((prev) => ({ ...prev, isOpen: false, data: null }));
  };

  // Close on outside click, window resize, or scroll
  useEffect(() => {
    if (!state.isOpen) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeContextMenu();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeContextMenu();
    };

    const handleScrollOrResize = () => {
      closeContextMenu();
    };

    window.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [state.isOpen]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    if (onNotify) onNotify(`Copied ${label} to clipboard`);
    setTimeout(() => {
      setCopied(null);
      closeContextMenu();
    }, 800);
  };

  // Navigation handlers for Tab items
  const handleOpenTab = (tabId: string) => {
    if (onNavigateTab) onNavigateTab(tabId);
    closeContextMenu();
  };

  const handleOpenTabInNewTab = (tabId: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    window.open(url.toString(), '_blank');
    closeContextMenu();
  };

  const handleOpenTabInNewWindow = (tabId: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    window.open(
      url.toString(),
      `tab_${tabId}`,
      'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no'
    );
    closeContextMenu();
  };

  const handleCopyTabLink = (tabId: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', tabId);
    copyToClipboard(url.toString(), 'Page Link');
  };

  return (
    <SmartContextMenuContext.Provider value={{ openContextMenu, closeContextMenu }}>
      {children}

      {state.isOpen && state.data && (
        <div
          ref={menuRef}
          style={{
            position: 'fixed',
            top: `${state.y}px`,
            left: `${state.x}px`,
            zIndex: 9999
          }}
          className="w-60 bg-slate-900/95 backdrop-blur-md border border-emerald-500/30 rounded-xl shadow-2xl shadow-black/80 py-1.5 text-xs text-slate-200 animate-in fade-in zoom-in-95 duration-100 select-none overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header indicator */}
          <div className="px-3 py-1.5 border-b border-slate-800/80 mb-1 flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span className="truncate">
              {state.data.tabLabel ||
                state.data.file?.name ||
                state.data.recordName ||
                state.data.calendarEvent?.title ||
                'Quick Actions'}
            </span>
            <span className="text-[10px] uppercase font-mono px-1 rounded bg-slate-800 text-emerald-400 border border-slate-700">
              {state.data.type}
            </span>
          </div>

          {/* SIDEBAR NAVIGATION CONTEXT MENU */}
          {state.data.type === 'sidebar' && state.data.tabId && (
            <>
              <button
                onClick={() => handleOpenTab(state.data!.tabId!)}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>Open Module</span>
              </button>
              <button
                onClick={() => handleOpenTabInNewTab(state.data!.tabId!)}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                <span>Open in New Tab</span>
              </button>
              <button
                onClick={() => handleOpenTabInNewWindow(state.data!.tabId!)}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <FolderOpen className="w-3.5 h-3.5 text-emerald-400" />
                <span>Open in New Window</span>
              </button>
              <div className="my-1 border-t border-slate-800/80" />
              <button
                onClick={() => handleCopyTabLink(state.data!.tabId!)}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                {copied === 'Page Link' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>{copied === 'Page Link' ? 'Link Copied!' : 'Copy Page Link'}</span>
              </button>
              <button
                onClick={() => {
                  if (onNotify) {
                    onNotify(`Favorited ${state.data?.tabLabel || state.data?.tabId}`);
                  }
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <span>Add to Fast Access</span>
              </button>
            </>
          )}

          {/* UPLOADED FILE CONTEXT MENU */}
          {state.data.type === 'file' && state.data.file && (
            <>
              <button
                onClick={() => {
                  if (onPreviewFile) onPreviewFile(state.data!.file!);
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Eye className="w-3.5 h-3.5 text-emerald-400" />
                <span>Preview Document</span>
              </button>
              <button
                onClick={async () => {
                  const url = await import('../../services/fileStorageService').then((m) =>
                    m.fileStorageService.getFileUrl(state.data!.file!.id)
                  );
                  if (url) window.open(url, '_blank');
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                <span>Open in New Tab</span>
              </button>
              <button
                onClick={() => {
                  if (onDownloadFile) onDownloadFile(state.data!.file!);
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>Download File</span>
              </button>
              <div className="my-1 border-t border-slate-800/80" />
              <button
                onClick={() => {
                  if (onRenameFile) onRenameFile(state.data!.file!);
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-300" />
                <span>Rename File</span>
              </button>
              <button
                onClick={() => {
                  if (onReplaceFile) onReplaceFile(state.data!.file!);
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
                <span>Upload New Version (v{state.data!.file!.version + 1})</span>
              </button>
              <button
                onClick={() => {
                  copyToClipboard(state.data!.file!.id, 'File Checksum ID');
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy File Identifier</span>
              </button>
              <div className="my-1 border-t border-slate-800/80" />
              <button
                onClick={() => {
                  if (onDeleteFile) onDeleteFile(state.data!.file!);
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-red-950/60 text-red-400 hover:text-red-300 transition-colors text-left"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
                <span>Delete File</span>
              </button>
            </>
          )}

          {/* STUDENT / FACULTY RECORD CONTEXT MENU */}
          {(state.data.type === 'student' || state.data.type === 'faculty') && (
            <>
              <button
                onClick={() => {
                  if (onViewRecord && state.data?.recordId) {
                    onViewRecord(state.data.recordId, state.data.type as 'student' | 'faculty');
                  }
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span>View Full Profile</span>
              </button>
              <button
                onClick={() => {
                  if (state.data?.recordId) {
                    copyToClipboard(state.data.recordId, 'Record ID');
                  }
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Registration ID</span>
              </button>
              {state.data.tabId && (
                <button
                  onClick={() => handleOpenTabInNewTab(state.data!.tabId!)}
                  className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Open Registry in New Tab</span>
                </button>
              )}
            </>
          )}

          {/* CALENDAR EVENT CONTEXT MENU */}
          {state.data.type === 'calendar' && state.data.calendarEvent && (
            <>
              <button
                onClick={() => {
                  if (onNotify) {
                    onNotify(`Event: ${state.data?.calendarEvent?.title} on ${state.data?.calendarEvent?.date}`);
                  }
                  closeContextMenu();
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>View Event Details</span>
              </button>
              <button
                onClick={() => {
                  copyToClipboard(
                    `${state.data?.calendarEvent?.title} - ${state.data?.calendarEvent?.date}`,
                    'Event Details'
                  );
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Event Schedule</span>
              </button>
            </>
          )}

          {/* DASHBOARD CARD / GENERAL CONTEXT MENU */}
          {(state.data.type === 'card' || state.data.type === 'general') && (
            <>
              {state.data.tabId && (
                <>
                  <button
                    onClick={() => handleOpenTab(state.data!.tabId!)}
                    className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                  >
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Open Module Desk</span>
                  </button>
                  <button
                    onClick={() => handleOpenTabInNewTab(state.data!.tabId!)}
                    className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Open Module in New Tab</span>
                  </button>
                </>
              )}
              <button
                onClick={() => {
                  copyToClipboard(window.location.href, 'Current URL');
                }}
                className="w-full px-3 py-2 flex items-center space-x-2.5 hover:bg-emerald-950/60 hover:text-emerald-300 transition-colors text-left"
              >
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy Section URL</span>
              </button>
            </>
          )}

          {/* CUSTOM USER ACTIONS */}
          {state.data.customActions &&
            state.data.customActions.map((action, idx) => (
              <React.Fragment key={idx}>
                {action.dividerBefore && <div className="my-1 border-t border-slate-800/80" />}
                <button
                  onClick={() => {
                    action.action();
                    closeContextMenu();
                  }}
                  className={`w-full px-3 py-2 flex items-center space-x-2.5 transition-colors text-left ${
                    action.destructive
                      ? 'hover:bg-red-950/60 text-red-400 hover:text-red-300'
                      : 'hover:bg-emerald-950/60 hover:text-emerald-300'
                  }`}
                >
                  {action.icon || <Info className="w-3.5 h-3.5 text-slate-400" />}
                  <span>{action.label}</span>
                </button>
              </React.Fragment>
            ))}
        </div>
      )}
    </SmartContextMenuContext.Provider>
  );
};
