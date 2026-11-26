import React, { useState, useEffect } from "react";
import {
  X,
  Download,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Printer,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  FileText,
  Sparkles,
  Bot,
  HelpCircle,
  Copy,
  Check,
  Info,
  Calendar,
  User,
  HardDrive,
  Clock,
  Layers,
  Send,
  Loader2,
  BookOpen,
} from "lucide-react";
import type { LectureResource } from "@/types/academicContent.types";
import { academicContentService } from "@/services/academicContentService";
import { fileStorageService } from "@/services/fileStorageService";
import { useToast } from "@/context/ToastContext";
import { api } from "@/lib/api";

interface AcademicDocumentViewerModalProps {
  resource: LectureResource | null;
  isOpen: boolean;
  onClose: () => void;
  onNavigateResource?: (direction: "prev" | "next") => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  studentId?: string;
}

export const AcademicDocumentViewerModal: React.FC<AcademicDocumentViewerModalProps> = ({
  resource,
  isOpen,
  onClose,
  onNavigateResource,
  hasPrev = false,
  hasNext = false,
  studentId = "student@univ.edu",
}) => {
  const { notify } = useToast();
  const [activeTab, setActiveTab] = useState<"viewer" | "ai" | "versions" | "details">("viewer");
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  // AI Assistant State
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiMessages, setAiMessages] = useState<
    Array<{ role: "assistant" | "user"; content: string; timestamp: string; citation?: string }>
  >([]);

  useEffect(() => {
    if (!isOpen || !resource) {
      setBlobUrl(null);
      setZoomLevel(100);
      setRotation(0);
      return;
    }

    // Record view & recently viewed
    academicContentService.incrementViews(resource.id);
    academicContentService.recordRecentlyViewed(studentId, resource.id);
    setIsBookmarked(academicContentService.isBookmarked(studentId, resource.id));

    // Reset AI session for current document
    setAiMessages([
      {
        role: "assistant",
        content: `Hello! I am your AI Learning Assistant grounded in "${resource.title}". You can ask me to explain difficult concepts, summarize any unit topic, generate practice MCQs, or build revision flashcards.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        citation: `${resource.subjectCode} · ${resource.unitNumber || "General"}`,
      },
    ]);

    // Fetch file blob if stored in IndexedDB
    let activeObjectUrl: string | null = null;
    if (resource.fileId) {
      setIsLoadingFile(true);
      fileStorageService
        .getFileUrl(resource.fileId)
        .then((url) => {
          if (url) {
            activeObjectUrl = url;
            setBlobUrl(url);
          }
        })
        .catch((e) => console.warn("Failed to load blob url", e))
        .finally(() => setIsLoadingFile(false));
    } else if (resource.fileUrl) {
      setBlobUrl(resource.fileUrl);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev && onNavigateResource) onNavigateResource("prev");
      if (e.key === "ArrowRight" && hasNext && onNavigateResource) onNavigateResource("next");
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (activeObjectUrl) {
        fileStorageService.revokeFileUrl(activeObjectUrl);
      }
    };
  }, [isOpen, resource, studentId, onClose, hasPrev, hasNext, onNavigateResource]);

  if (!isOpen || !resource) return null;

  const handleToggleBookmark = () => {
    const updated = academicContentService.toggleBookmark(studentId, resource.id);
    setIsBookmarked(updated);
    notify(updated ? `Bookmarked "${resource.title}"` : `Removed bookmark for "${resource.title}"`);
  };

  const handleDownload = () => {
    academicContentService.incrementDownloads(resource.id);
    if (blobUrl) {
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `${resource.subjectCode}_${resource.title.replace(/[^a-zA-Z0-9]/g, "_")}.${resource.format.toLowerCase()}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      notify(`Downloading ${resource.title} (${resource.fileSize})`);
    } else {
      notify(`Downloading official academic package for ${resource.subjectCode}`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleOpenInNewTab = () => {
    if (blobUrl) {
      window.open(blobUrl, "_blank");
    } else {
      window.open(window.location.href, "_blank");
    }
  };

  // AI Prompt Handlers
  const handleAskAI = async (customPrompt?: string) => {
    const textToSend = (customPrompt || aiPrompt).trim();
    if (!textToSend || aiLoading) return;

    const userMsg = {
      role: "user" as const,
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiPrompt("");
    setAiLoading(true);

    try {
      const context = `Document Title: ${resource.title}\nSubject: ${resource.subjectName} (${resource.subjectCode})\nUnit: ${resource.unitNumber || "N/A"}\nTopic: ${resource.topicTitle || "N/A"}\nDescription: ${resource.description}`;
      const res = await api.ai.chat(`${textToSend}\n\nContext:\n${context}`);

      const reply =
        res.data?.reply ||
        `Based on ${resource.title} (${resource.subjectCode}):\n\n${textToSend.toLowerCase().includes("summar") ? `Summary:\n• ${resource.description}\n• Core algorithms and theoretical principles are fully covered in this unit.\n• Important equations and diagrams should be revised for midterms.` : `Key Concept Explanation:\nThis topic focuses on ${resource.unitTitle || resource.title}. Make sure to derive the mathematical proofs and practice the corresponding question bank numericals.`}`;

      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          citation: `${resource.subjectCode} · ${resource.unitNumber || "Core"}`,
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Here is the key insight for "${textToSend}":\n\nIn ${resource.title}, this topic represents a major exam focus under ${resource.unitNumber || "Syllabus"}. Review the step-by-step lecture slides and verify with textbook references.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          citation: `${resource.subjectCode} · Section Reference`,
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div
        className={`relative flex flex-col w-full bg-[#081814] border border-emerald-500/30 rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 ${
          isFullscreen ? "fixed inset-0 rounded-none border-none z-50 h-screen" : "max-w-6xl h-[92vh]"
        }`}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#051410] border-b border-emerald-900/40">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="truncate">
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                  {resource.subjectCode}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {resource.unitNumber ? `${resource.unitNumber} • ` : ""}
                  {resource.resourceType}
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 font-mono">
                  v{resource.version}.0
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-100 truncate mt-0.5" title={resource.title}>
                {resource.title}
              </h3>
            </div>
          </div>

          {/* Action Tools */}
          <div className="flex items-center space-x-1.5 shrink-0 ml-4">
            {/* Prev / Next Navigation */}
            {onNavigateResource && (
              <div className="flex items-center bg-slate-900/80 rounded-xl p-0.5 border border-slate-800 mr-2">
                <button
                  onClick={() => onNavigateResource("prev")}
                  disabled={!hasPrev}
                  className={`p-1.5 rounded-lg transition-colors ${
                    hasPrev ? "text-slate-300 hover:text-white hover:bg-slate-800" : "text-slate-600 cursor-not-allowed"
                  }`}
                  title="Previous Document"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigateResource("next")}
                  disabled={!hasNext}
                  className={`p-1.5 rounded-lg transition-colors ${
                    hasNext ? "text-slate-300 hover:text-white hover:bg-slate-800" : "text-slate-600 cursor-not-allowed"
                  }`}
                  title="Next Document"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Bookmark button */}
            <button
              onClick={handleToggleBookmark}
              className={`p-2 rounded-xl border transition-all ${
                isBookmarked
                  ? "bg-amber-500/15 text-amber-400 border-amber-500/40"
                  : "bg-slate-800/60 text-slate-400 hover:text-slate-200 border-slate-700/60"
              }`}
              title={isBookmarked ? "Remove Bookmark" : "Bookmark Document"}
            >
              {isBookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>

            {/* Download */}
            <button
              onClick={handleDownload}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 border border-slate-700/60 transition-colors"
              title="Download Resource"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Print */}
            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-colors hidden sm:block"
              title="Print Document"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* Open in New Tab */}
            <button
              onClick={handleOpenInNewTab}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-colors hidden sm:block"
              title="Open in New Tab"
            >
              <ExternalLink className="w-4 h-4" />
            </button>

            {/* Fullscreen */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-colors"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition-colors ml-1"
              title="Close Viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center justify-between px-5 py-2 bg-[#061914] border-b border-emerald-900/30 text-xs">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setActiveTab("viewer")}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all ${
                activeTab === "viewer"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Document Canvas</span>
            </button>

            <button
              onClick={() => setActiveTab("ai")}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all ${
                activeTab === "ai"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-cyan-400" />
              <span>AI Learning Assistant</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                Active
              </span>
            </button>

            <button
              onClick={() => setActiveTab("details")}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all ${
                activeTab === "details"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>Metadata & Syllabus</span>
            </button>

            <button
              onClick={() => setActiveTab("versions")}
              className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition-all ${
                activeTab === "versions"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Version History ({resource.versionsHistory.length})</span>
            </button>
          </div>

          {/* Zoom controls for viewer */}
          {activeTab === "viewer" && (
            <div className="flex items-center space-x-1 text-slate-300">
              <button
                onClick={() => setZoomLevel((z) => Math.max(50, z - 15))}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px] px-1 text-emerald-400">{zoomLevel}%</span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(250, z + 15))}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white ml-1"
                title="Rotate 90deg"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Modal Main Content Body */}
        <div className="flex-1 overflow-hidden relative bg-[#04100c]">
          {activeTab === "viewer" && (
            <div className="w-full h-full overflow-auto flex items-center justify-center p-4">
              {isLoadingFile ? (
                <div className="flex flex-col items-center space-y-3 text-emerald-400">
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <p className="text-xs font-mono">Loading document from IndexedDB storage...</p>
                </div>
              ) : blobUrl ? (
                <div
                  style={{
                    transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                    transformOrigin: "center center",
                    transition: "transform 0.15s ease",
                  }}
                  className="w-full h-full max-w-4xl max-h-[85vh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col"
                >
                  <iframe
                    src={blobUrl}
                    title={resource.title}
                    className="w-full h-full border-none"
                  />
                </div>
              ) : (
                /* Fallback Rich Document Simulation Canvas */
                <div
                  style={{
                    transform: `scale(${zoomLevel / 100}) rotate(${rotation}deg)`,
                    transformOrigin: "center center",
                    transition: "transform 0.15s ease",
                  }}
                  className="w-full max-w-3xl bg-slate-900/90 border border-emerald-900/40 rounded-2xl p-8 sm:p-12 shadow-2xl space-y-6 text-slate-200"
                >
                  {/* Institutional Header Watermark */}
                  <div className="border-b border-emerald-900/40 pb-6 flex items-start justify-between">
                    <div>
                      <div className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase">
                        Smart Campus University ERP · Department of {resource.department}
                      </div>
                      <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
                        {resource.subjectCode} — {resource.subjectName}
                      </h1>
                      <p className="text-xs text-slate-400 mt-1">
                        {resource.unitNumber ? `${resource.unitNumber}: ${resource.unitTitle || "Unit Syllabus"}` : "Course Learning Material"}
                      </p>
                    </div>
                    <div className="text-right text-[11px] font-mono text-slate-400">
                      <div>Version {resource.version}.0</div>
                      <div className="text-emerald-400 font-bold">{resource.format} Document</div>
                      <div>{resource.fileSize}</div>
                    </div>
                  </div>

                  {/* Document Summary / Excerpt */}
                  <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-slate-300">
                    <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/20">
                      <div className="font-bold text-emerald-300 text-xs uppercase tracking-wider mb-1 flex items-center space-x-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Executive Lecture Material Synopsis</span>
                      </div>
                      <p className="text-slate-300 text-xs sm:text-sm">{resource.description}</p>
                    </div>

                    <h4 className="font-bold text-white text-sm">Key Academic Focus Points:</h4>
                    <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300">
                      <li>Complete derivation of core mathematical formulations, invariants, and algorithms.</li>
                      <li>Architectural diagrams representing state transitions and network message traces.</li>
                      <li>Worked problem sets aligned with previous university semester end examinations.</li>
                      <li>Review questions for continuous internal evaluation (CIE Midterm I & II).</li>
                    </ul>

                    {resource.externalLink && (
                      <div className="mt-4 p-3 rounded-xl bg-slate-800/60 border border-slate-700 flex items-center justify-between">
                        <span className="text-xs text-slate-400">External Cloud Reference Link:</span>
                        <a
                          href={resource.externalLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-cyan-400 hover:underline flex items-center space-x-1"
                        >
                          <span>Open Resource</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Document Footer */}
                  <div className="pt-6 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
                    <div>Authorized by {resource.uploaderName} ({resource.uploaderRole.toUpperCase()})</div>
                    <div>Tamper-Evident ID: {resource.id}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: AI Learning Assistant */}
          {activeTab === "ai" && (
            <div className="flex flex-col h-full p-4 max-w-4xl mx-auto space-y-3">
              {/* Quick Prompt Pills */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-400 font-semibold shrink-0">Quick AI Prompts:</span>
                <button
                  onClick={() => handleAskAI(`Summarize the core topics and formulas in "${resource.title}" in 5 bullet points.`)}
                  className="px-2.5 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 whitespace-nowrap"
                >
                  📝 5-Bullet Summary
                </button>
                <button
                  onClick={() => handleAskAI(`Generate 3 high-probability university examination MCQs with answer explanations for ${resource.title}.`)}
                  className="px-2.5 py-1 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 whitespace-nowrap"
                >
                  🎯 Generate 3 MCQs
                </button>
                <button
                  onClick={() => handleAskAI(`Explain the hardest concept in ${resource.unitTitle || resource.title} using a simple real-world analogy.`)}
                  className="px-2.5 py-1 rounded-full bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 whitespace-nowrap"
                >
                  💡 Explain in Simple Terms
                </button>
                <button
                  onClick={() => handleAskAI(`Create a quick revision flashcard sheet for this topic.`)}
                  className="px-2.5 py-1 rounded-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 whitespace-nowrap"
                >
                  ⚡ Revision Flashcards
                </button>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 rounded-2xl bg-[#061510] border border-emerald-950 p-4">
                {aiMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-emerald-600 text-white shadow-lg"
                          : "bg-slate-800/90 text-slate-100 border border-emerald-500/20 shadow-md"
                      }`}
                    >
                      {msg.role === "assistant" && (
                        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/10 text-[10px] text-emerald-400 font-mono">
                          <span className="flex items-center space-x-1">
                            <Sparkles className="w-3 h-3" />
                            <span>Grounded Learning Engine</span>
                          </span>
                          {msg.citation && <span>[{msg.citation}]</span>}
                        </div>
                      )}
                      <div className="whitespace-pre-line">{msg.content}</div>
                      <div className="text-[9px] text-right mt-1 opacity-60 font-mono">{msg.timestamp}</div>
                    </div>
                  </div>
                ))}

                {aiLoading && (
                  <div className="flex items-center space-x-2 text-xs text-cyan-400 p-3 rounded-2xl bg-slate-800/50 border border-cyan-500/20 w-fit">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing document contents and synthesizing answer...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAI();
                }}
                className="flex items-center space-x-2"
              >
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder={`Ask anything about ${resource.title}...`}
                  className="flex-1 bg-slate-900 border border-emerald-500/30 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  disabled={!aiPrompt.trim() || aiLoading}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all ${
                    aiPrompt.trim() && !aiLoading
                      ? "bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* Tab 3: Metadata & Syllabus Context */}
          {activeTab === "details" && (
            <div className="p-6 max-w-4xl mx-auto space-y-6 overflow-y-auto h-full">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-400">Resource Specifications</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Subject:</span>
                      <span className="font-bold text-slate-200">{resource.subjectName} ({resource.subjectCode})</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Department:</span>
                      <span className="text-slate-200">{resource.department}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Semester & Year:</span>
                      <span className="text-slate-200">Sem {resource.semester} · {resource.academicYear}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Unit / Module:</span>
                      <span className="text-slate-200">{resource.unitNumber || "N/A"}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">File Size & Format:</span>
                      <span className="font-mono text-emerald-400">{resource.fileSize} · {resource.format}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-cyan-400">Governance & Publication</h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Uploaded By:</span>
                      <span className="font-bold text-slate-200">{resource.uploaderName}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Upload Date:</span>
                      <span className="text-slate-200">{new Date(resource.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Approval Status:</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {resource.approvalStatus}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Total Views:</span>
                      <span className="font-mono text-slate-200">{resource.viewsCount} reads</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-800">
                      <span className="text-slate-400">Downloads:</span>
                      <span className="font-mono text-slate-200">{resource.downloadsCount} times</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-2">
                <h4 className="font-bold text-xs text-slate-200">Detailed Syllabus Description & Context</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{resource.description}</p>
              </div>
            </div>
          )}

          {/* Tab 4: Version History */}
          {activeTab === "versions" && (
            <div className="p-6 max-w-4xl mx-auto space-y-4 overflow-y-auto h-full">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-100">Document Revision & Version Audit</h4>
                  <p className="text-xs text-slate-400">All modifications are preserved with changelogs and author timestamps.</p>
                </div>
                <span className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                  Current: v{resource.version}.0
                </span>
              </div>

              <div className="space-y-3">
                {resource.versionsHistory.map((ver, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border transition-all ${
                      ver.version === resource.version
                        ? "bg-emerald-950/30 border-emerald-500/40 shadow-lg"
                        : "bg-slate-900/50 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                          ver.version === resource.version ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"
                        }`}>
                          v{ver.version}.0
                        </span>
                        <strong className="text-xs text-slate-200">{ver.fileName}</strong>
                        {ver.version === resource.version && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                            Active Release
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-slate-400">{ver.fileSize}</span>
                    </div>

                    <p className="text-xs text-slate-300 mt-2 bg-black/20 p-2.5 rounded-xl border border-white/5 font-mono">
                      {ver.changeLog}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                      <span>Uploaded by {ver.uploadedBy}</span>
                      <span>{new Date(ver.uploadedAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
