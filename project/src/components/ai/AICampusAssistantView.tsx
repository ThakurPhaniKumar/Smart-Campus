import React, { useState, useEffect, useRef } from "react";
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertTriangle,
  Users,
  CalendarCheck,
  CreditCard,
  Building2,
  GraduationCap,
  Clock,
  ArrowRight,
  ShieldCheck,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Check,
  Trash2,
  Plus,
  MessageSquare,
  FileText,
  ChevronRight,
  HelpCircle,
  Layers,
  BookOpen,
  Upload,
  Eye,
  RotateCcw,
  X,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import type { Role, TabId } from "@/types";
import {
  aiAssistantService,
  AIChatMessage,
  ConversationThread,
  UnifiedSearchResult,
  DocumentAnalysisResponse,
} from "@/services/aiAssistantService";
import { api } from "@/lib/api";

interface AICampusAssistantViewProps {
  profile?: {
    id?: string;
    full_name?: string;
    role?: Role;
    department?: string | null;
    student_id?: string;
    faculty_id?: string;
    student_data?: any;
    faculty_data?: any;
  } | null;
  onSelectTab?: (tab: TabId) => void;
}

type AssistantMode = "chat" | "document" | "search";

export function AICampusAssistantView({ profile, onSelectTab }: AICampusAssistantViewProps) {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const studentId = profile?.student_data?.roll_number || profile?.student_data?.registration_no || profile?.student_id;
  const facultyId = profile?.faculty_data?.employee_id || profile?.faculty_id;
  const userId = profile?.id || studentId || facultyId || "guest_user";
  const userRole: Role = profile?.role || "student";
  const userName = profile?.full_name || "Campus Member";

  // State: View Mode
  const [activeMode, setActiveMode] = useState<AssistantMode>("chat");

  // State: AI Backend Status
  const [aiStatus, setAiStatus] = useState<{
    provider: string;
    model: string;
    status: string;
    offlineMode: boolean;
  }>({
    provider: "Smart Campus Grounded Engine",
    model: "ERP Introspection Engine",
    status: "active",
    offlineMode: true,
  });

  // State: Threads & Active Thread
  const [threads, setThreads] = useState<ConversationThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // State: Chat Query & Loading
  const [inputQuery, setInputQuery] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  // State: MCQ Answers tracking: { [mcqId]: selectedOptionIndex }
  const [userMcqAnswers, setUserMcqAnswers] = useState<Record<string, number>>({});
  // State: Flashcard Flipped tracking: { [flashcardId]: boolean }
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  // State: Document Assistant
  const [docTitle, setDocTitle] = useState("");
  const [docContent, setDocContent] = useState("");
  const [docTask, setDocTask] = useState<"summarize" | "explain" | "mcq" | "flashcards" | "qa">("summarize");
  const [docQuestion, setDocQuestion] = useState("");
  const [docAnalyzing, setDocAnalyzing] = useState(false);
  const [docResult, setDocResult] = useState<DocumentAnalysisResponse | null>(null);

  // State: Unified Search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState<string>("All");
  const [searchResults, setSearchResults] = useState<UnifiedSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Threads and AI Status
  useEffect(() => {
    // Check AI server status
    api.ai
      .status()
      .then((res) => {
        if (res.data) {
          setAiStatus({
            provider: res.data.provider || "Gemini / Grounded Engine",
            model: res.data.model || "Gemini 2.0 Flash / Grounded",
            status: res.data.status || "active",
            offlineMode: !!res.data.offlineMode,
          });
        }
      })
      .catch(() => {
        setAiStatus({
          provider: "Smart Campus ERP Engine",
          model: "Grounded Live Introspection",
          status: "active",
          offlineMode: true,
        });
      });

    // Load user conversation threads
    const userThreads = aiAssistantService.getThreads(userId);
    if (userThreads.length === 0) {
      const initialThread = aiAssistantService.createThread(
        userId,
        userRole,
        `Academic Chat - ${new Date().toLocaleDateString([], { month: "short", day: "numeric" })}`
      );
      setThreads([initialThread]);
      setActiveThreadId(initialThread.id);
    } else {
      setThreads(userThreads);
      setActiveThreadId(userThreads[0].id);
    }
  }, [userId, userRole]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (activeMode === "chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [threads, activeThreadId, isGenerating, activeMode]);

  // Active Thread Helper
  const currentThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  // Navigate to ERP Tab helper
  const handleNavigateTab = (tab: TabId) => {
    if (onSelectTab) {
      onSelectTab(tab);
    }
    window.dispatchEvent(new CustomEvent("smart_campus_navigate_tab", { detail: tab }));
  };

  // Handle Send Chat Query
  const handleSendChat = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || isGenerating) return;

    if (!currentThread) return;

    const userMessage: AIChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    // Append user message immediately
    const updatedThreadsWithUser = threads.map((t) => {
      if (t.id === currentThread.id) {
        return {
          ...t,
          updatedAt: new Date().toISOString(),
          messages: [...t.messages, userMessage],
        };
      }
      return t;
    });
    setThreads(updatedThreadsWithUser);
    aiAssistantService.saveThreads(userId, updatedThreadsWithUser);
    setInputQuery("");
    setIsGenerating(true);

    try {
      const aiResponse = await aiAssistantService.queryCampusAssistant({
        query: textToSend.trim(),
        role: userRole,
        userId,
        userName,
        department: profile?.department,
        conversationHistory: currentThread.messages,
      });

      // Update thread with assistant message
      setThreads((prevThreads) => {
        const next = prevThreads.map((t) => {
          if (t.id === currentThread.id) {
            // Auto update thread title if first prompt
            let title = t.title;
            if (t.messages.length <= 2) {
              title = textToSend.trim().slice(0, 32) + (textToSend.length > 32 ? "..." : "");
            }
            return {
              ...t,
              title,
              updatedAt: new Date().toISOString(),
              messages: [...t.messages, aiResponse],
            };
          }
          return t;
        });
        aiAssistantService.saveThreads(userId, next);
        return next;
      });
    } catch {
      notify("Failed to generate AI response. Using grounded fallback.");
      const fallbackMsg: AIChatMessage = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        text: "I encountered a network timeout communicating with the cloud model, but all your local campus records remain safely accessible. Please try asking again or switch to Unified Campus Search.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        metadata: { source: "grounded_erp" },
      };
      setThreads((prevThreads) => {
        const next = prevThreads.map((t) =>
          t.id === currentThread.id ? { ...t, messages: [...t.messages, fallbackMsg] } : t
        );
        aiAssistantService.saveThreads(userId, next);
        return next;
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Create New Thread
  const handleCreateNewThread = () => {
    const newThread = aiAssistantService.createThread(
      userId,
      userRole,
      `New Conversation ${threads.length + 1}`
    );
    const updated = [newThread, ...threads];
    setThreads(updated);
    setActiveThreadId(newThread.id);
    aiAssistantService.saveThreads(userId, updated);
    notify("Started new conversation session");
  };

  // Delete Thread
  const handleDeleteThread = (threadId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (threads.length <= 1) {
      // Re-initialize empty
      const fresh = aiAssistantService.createThread(userId, userRole, "New Conversation");
      setThreads([fresh]);
      setActiveThreadId(fresh.id);
      aiAssistantService.saveThreads(userId, [fresh]);
      return;
    }
    const updated = threads.filter((t) => t.id !== threadId);
    setThreads(updated);
    aiAssistantService.saveThreads(userId, updated);
    if (activeThreadId === threadId) {
      setActiveThreadId(updated[0].id);
    }
    notify("Conversation deleted");
  };

  // Clear Current Conversation
  const handleClearCurrentThread = () => {
    if (!currentThread) return;
    const clearedMessages: AIChatMessage[] = [
      {
        id: `welcome-${Date.now()}`,
        sender: "assistant",
        text: `Conversation cleared. How can I assist you with your ${userRole} records today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        metadata: {
          source: "grounded_erp",
          suggestedFollowUps: aiAssistantService.getSuggestedPromptsForRole(userRole).slice(0, 3),
        },
      },
    ];
    const updated = threads.map((t) =>
      t.id === currentThread.id ? { ...t, messages: clearedMessages, updatedAt: new Date().toISOString() } : t
    );
    setThreads(updated);
    aiAssistantService.saveThreads(userId, updated);
    notify("Conversation history reset");
  };

  // Copy Message to Clipboard
  const handleCopyMessage = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    notify("Copied to clipboard");
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Feedback Toggle
  const handleFeedback = (msgId: string, feedback: "helpful" | "unhelpful") => {
    if (!currentThread) return;
    aiAssistantService.updateMessageFeedback(userId, currentThread.id, msgId, feedback);
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === currentThread.id) {
          return {
            ...t,
            messages: t.messages.map((m) => (m.id === msgId ? { ...m, feedback } : m)),
          };
        }
        return t;
      })
    );
    notify(feedback === "helpful" ? "Thank you for the positive feedback!" : "Feedback recorded.");
  };

  // MCQ Selection handler
  const handleSelectMcq = (mcqId: string, optionIdx: number) => {
    setUserMcqAnswers((prev) => ({ ...prev, [mcqId]: optionIdx }));
  };

  // Flashcard toggle handler
  const handleToggleFlashcard = (cardId: string) => {
    setFlippedCards((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  // Document Analysis Action
  const handleAnalyzeDocument = async () => {
    if (!docContent.trim()) {
      notify("Please paste document content or upload a file first.");
      return;
    }
    if (docTask === "qa" && !docQuestion.trim()) {
      notify("Please enter a question to ask about the document.");
      return;
    }

    setDocAnalyzing(true);
    setDocResult(null);

    try {
      const result = await aiAssistantService.analyzeDocument({
        task: docTask,
        documentTitle: docTitle.trim() || "Academic Document",
        content: docContent.trim(),
        userQuestion: docTask === "qa" ? docQuestion.trim() : undefined,
      });
      setDocResult(result);
      notify("Document analysis completed successfully!");
    } catch {
      notify("Document analysis failed. Check connection or try smaller text.");
    } finally {
      setDocAnalyzing(false);
    }
  };

  // Load Sample Document
  const handleLoadSampleDocument = (type: "os" | "dsa") => {
    if (type === "os") {
      setDocTitle("Lecture 14: Virtual Memory & Page Replacement");
      setDocContent(
        `OPERATING SYSTEMS — UNIT 3: MEMORY MANAGEMENT & VIRTUAL MEMORY\n\n` +
          `1. Virtual Memory Concepts:\n` +
          `Virtual memory is a storage allocation scheme in which secondary memory can be addressed as though it were part of main memory. The addresses a program may use to reference memory are distinguished from the addresses the memory system uses to identify physical storage sites, and program-generated addresses are translated automatically to the corresponding machine addresses.\n\n` +
          `2. Page Fault Handling:\n` +
          `When a process references a page that is not currently mapped into physical frame storage, a hardware trap known as a 'Page Fault' is triggered. The OS kernel traps into supervisor mode, saves process context, allocates an available physical frame (or selects a victim frame via page replacement), initiates asynchronous I/O disk fetch from swap space, updates the Page Table entry with the valid bit set to 1, and restarts the instruction.\n\n` +
          `3. Page Replacement Algorithms:\n` +
          `• First-In-First-Out (FIFO): Replaces the oldest loaded page frame. Exhibits Belady's Anomaly where allocating more physical frames can counter-intuitively increase page faults.\n` +
          `• Optimal Algorithm (OPT / Belady's Min): Replaces the page that will not be used for the longest period in future execution. Used as theoretical upper benchmark.\n` +
          `• Least Recently Used (LRU): Replaces the page that has not been referenced for the longest period. Implemented via hardware counters or stack architectures.\n` +
          `• Clock / Second-Chance Algorithm: Practical approximation of LRU using reference bits in a circular queue.\n\n` +
          `4. Thrashing & Working Set Model:\n` +
          `Thrashing occurs when total memory demands exceed available physical frames, causing the OS to spend more time swapping pages than executing CPU user instructions. Peter Denning's Working Set Model establishes that a process requires a threshold Working Set Window (Δ) to prevent thrashing.`
      );
    } else {
      setDocTitle("Syllabus & Core Notes: Balanced Search Trees (AVL & Red-Black)");
      setDocContent(
        `DATA STRUCTURES & ALGORITHMS — UNIT 4: BALANCED SEARCH TREES\n\n` +
          `1. Binary Search Tree Invariant:\n` +
          `For every node x, all keys in x's left subtree are strictly less than x.key, and all keys in x's right subtree are strictly greater than x.key. Unbalanced BSTs can degenerate into linked lists with O(N) worst-case search time.\n\n` +
          `2. AVL Tree Invariants & Rotations:\n` +
          `An AVL tree is a strictly height-balanced binary search tree where the balance factor BF(node) = Height(Left) - Height(Right) is in the set {-1, 0, +1}.\n` +
          `• LL Imbalance: Fixed via Single Right Rotation.\n` +
          `• RR Imbalance: Fixed via Single Left Rotation.\n` +
          `• LR Imbalance: Fixed via Left-Right Double Rotation (Left rotate left child, then Right rotate node).\n` +
          `• RL Imbalance: Fixed via Right-Left Double Rotation (Right rotate right child, then Left rotate node).\n` +
          `Search, insertion, and deletion all guarantee strict O(log N) worst-case time.\n\n` +
          `3. Red-Black Tree Properties:\n` +
          `A self-balancing BST where each node contains a color attribute (Red or Black):\n` +
          `1. Every node is either Red or Black.\n` +
          `2. The root is always Black.\n` +
          `3. Every leaf (NIL pointer) is Black.\n` +
          `4. If a node is Red, then both its children are Black (no two consecutive reds).\n` +
          `5. For each node, all simple paths from the node to descendant leaves contain the same number of Black nodes (Black-Height).`
      );
    }
  };

  // Handle File Upload for Document Assistant
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setDocTitle(file.name.replace(/\.[^/.]+$/, ""));
    const reader = new FileReader();

    if (file.name.endsWith(".txt") || file.name.endsWith(".md") || file.name.endsWith(".json") || file.name.endsWith(".csv")) {
      reader.onload = (event) => {
        setDocContent((event.target?.result as string) || "");
        notify(`Loaded "${file.name}"`);
      };
      reader.readAsText(file);
    } else {
      // For PDF/Word, read as text snippet or base64 placeholder
      reader.onload = (event) => {
        const text = (event.target?.result as string) || "";
        setDocContent(
          `Document File: ${file.name} (${Math.round(file.size / 1024)} KB)\n` +
            `Extracted content stream:\n` +
            text.slice(0, 4000)
        );
        notify(`Loaded binary document: "${file.name}"`);
      };
      reader.readAsText(file);
    }
  };

  // Send Document Result to Active Chat Thread
  const handleSendDocResultToChat = () => {
    if (!docResult || !currentThread) return;

    let messageText = `📄 **Document Analysis:** ${docResult.documentTitle}\n\n`;
    if (docResult.summary) {
      messageText += `**Summary:**\n${docResult.summary}\n\n`;
    }
    if (docResult.simplifiedExplanation) {
      messageText += `**Key Concept & Intuition:**\n${docResult.simplifiedExplanation}\n\n`;
    }
    if (docResult.keyPoints && docResult.keyPoints.length > 0) {
      messageText += `**Core Highlights:**\n` + docResult.keyPoints.map((p) => `• ${p}`).join("\n") + "\n\n";
    }
    if (docResult.qaAnswer) {
      messageText += `**Answer to your query:**\n${docResult.qaAnswer}\n\n`;
    }

    const docChatMessage: AIChatMessage = {
      id: `doc-${Date.now()}`,
      sender: "assistant",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      metadata: {
        source: "document_assistant",
        mcqs: docResult.mcqs,
        flashcards: docResult.flashcards,
        suggestedFollowUps: [
          `Explain ${docResult.documentTitle} further`,
          `Generate more test questions`,
          `Create study schedule for this topic`,
        ],
      },
    };

    const updated = threads.map((t) =>
      t.id === currentThread.id ? { ...t, messages: [...t.messages, docChatMessage] } : t
    );
    setThreads(updated);
    aiAssistantService.saveThreads(userId, updated);
    setActiveMode("chat");
    notify("Exported document study notes into conversational chat!");
  };

  // Unified Search Handler
  const handlePerformSearch = (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    const results = aiAssistantService.performUnifiedCampusSearch(query, userRole);
    if (searchCategory === "All") {
      setSearchResults(results);
    } else {
      setSearchResults(results.filter((r: UnifiedSearchResult) => r.category === searchCategory));
    }
    setIsSearching(false);
  };

  // Category filter for search
  const handleSelectSearchCategory = (cat: string) => {
    setSearchCategory(cat);
    const results = aiAssistantService.performUnifiedCampusSearch(searchQuery, userRole);
    if (cat === "All") {
      setSearchResults(results);
    } else {
      setSearchResults(results.filter((r: UnifiedSearchResult) => r.category === cat));
    }
  };

  const quickPrompts = aiAssistantService.getSuggestedPromptsForRole(userRole);

  const searchCategories = [
    "All",
    "Student",
    "Faculty",
    "Department",
    "Subject",
    "Assignment",
    "Lecture Note",
    "Syllabus",
    "Calendar Event",
    "Timetable",
    "Finance & Fee",
  ];

  return (
    <div
      className={`flex flex-col h-[calc(100vh-140px)] min-h-[620px] rounded-2xl border shadow-xl overflow-hidden transition-colors ${
        isDarkMode ? "bg-[#0B1220] border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-800"
      }`}
    >
      {/* ==================================================================== */}
      {/* TOP HEADER & MODE NAVIGATION BAR */}
      {/* ==================================================================== */}
      <div
        className={`px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b ${
          isDarkMode ? "bg-[#0F172A]/90 border-slate-800/80" : "bg-slate-50 border-slate-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight">AI Smart Campus Assistant</h2>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex items-center gap-1.5 ${
                  aiStatus.offlineMode
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                    : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    aiStatus.offlineMode ? "bg-amber-400" : "bg-emerald-400 animate-ping"
                  }`}
                />
                {aiStatus.offlineMode ? "Grounded ERP Engine" : "Gemini 2.0 Flash Active"}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Authenticated as{" "}
              <span className="font-medium text-emerald-400">
                {userName} ({userRole.toUpperCase()})
              </span>{" "}
              · Live Database Introspection
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div
          className={`flex items-center p-1 rounded-xl border ${
            isDarkMode ? "bg-[#0B1220] border-slate-800" : "bg-slate-100 border-slate-300"
          }`}
        >
          <button
            onClick={() => setActiveMode("chat")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeMode === "chat"
                ? "bg-emerald-600 text-white shadow-sm"
                : isDarkMode
                ? "text-slate-400 hover:text-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            Campus Assistant
          </button>
          <button
            onClick={() => setActiveMode("document")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeMode === "document"
                ? "bg-emerald-600 text-white shadow-sm"
                : isDarkMode
                ? "text-slate-400 hover:text-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Document Assistant
          </button>
          <button
            onClick={() => setActiveMode("search")}
            className={`flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeMode === "search"
                ? "bg-emerald-600 text-white shadow-sm"
                : isDarkMode
                ? "text-slate-400 hover:text-slate-200"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            Unified Search
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODE 1: CAMPUS CONVERSATION ASSISTANT */}
      {/* ==================================================================== */}
      {activeMode === "chat" && (
        <div className="flex flex-1 overflow-hidden relative">
          {/* Left Thread Sidebar */}
          <div
            className={`${
              sidebarOpen ? "w-72" : "w-0"
            } transition-all duration-300 overflow-hidden flex flex-col border-r shrink-0 ${
              isDarkMode ? "bg-[#090E17] border-slate-800" : "bg-slate-50 border-slate-200"
            }`}
          >
            <div className="p-3 border-b border-inherit flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Conversations</span>
              <button
                onClick={handleCreateNewThread}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                title="Start a new chat thread"
              >
                <Plus className="w-3.5 h-3.5" />
                New Chat
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {threads.map((thread) => {
                const isActive = thread.id === activeThreadId;
                return (
                  <div
                    key={thread.id}
                    onClick={() => setActiveThreadId(thread.id)}
                    className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                      isActive
                        ? isDarkMode
                          ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
                          : "bg-emerald-50 text-emerald-900 border border-emerald-200"
                        : isDarkMode
                        ? "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                        : "text-slate-600 hover:bg-slate-200/60 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-emerald-400" : "text-slate-500"}`} />
                      <div className="truncate">
                        <div className="font-medium truncate">{thread.title || "Untitled Session"}</div>
                        <div className="text-[10px] text-slate-500">
                          {new Date(thread.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteThread(thread.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-400 transition-opacity"
                      title="Delete thread"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="p-3 border-t border-inherit">
              <button
                onClick={handleClearCurrentThread}
                className={`w-full py-2 px-3 text-xs flex items-center justify-center gap-2 rounded-lg border transition-colors ${
                  isDarkMode
                    ? "border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 bg-slate-900/40"
                    : "border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-300 bg-white"
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Current Thread
              </button>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Quick Suggestions Chips */}
            <div
              className={`px-6 py-2.5 border-b overflow-x-auto flex items-center gap-2 scrollbar-none ${
                isDarkMode ? "bg-[#0B1220]/60 border-slate-800/60" : "bg-slate-50/60 border-slate-200"
              }`}
            >
              <button
                onClick={() => setSidebarOpen((prev) => !prev)}
                className={`p-1.5 rounded-lg border text-xs mr-2 shrink-0 ${
                  isDarkMode ? "border-slate-800 text-slate-400 hover:text-slate-200" : "border-slate-200 text-slate-600"
                }`}
                title="Toggle session history sidebar"
              >
                <Layers className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 shrink-0">
                Suggested:
              </span>
              {quickPrompts.slice(0, 5).map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendChat(prompt)}
                  disabled={isGenerating}
                  className={`text-xs px-3 py-1 rounded-full whitespace-nowrap transition-all border shrink-0 ${
                    isDarkMode
                      ? "bg-slate-900/80 border-slate-700/60 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                      : "bg-white border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-700 shadow-sm"
                  }`}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {currentThread?.messages.map((message) => {
                const isUser = message.sender === "user";
                return (
                  <div key={message.id} className={`flex gap-3.5 ${isUser ? "justify-end" : "justify-start"}`}>
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-md">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-3xl rounded-2xl p-4.5 space-y-3 shadow-md ${
                        isUser
                          ? "bg-emerald-600 text-white rounded-tr-none ml-12"
                          : isDarkMode
                          ? "bg-[#111A2E] border border-slate-800/90 text-slate-200 rounded-tl-none mr-12"
                          : "bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none mr-12"
                      }`}
                    >
                      {/* Message Text with Structured Markdown Formatting */}
                      <div className="text-sm leading-relaxed whitespace-pre-wrap font-sans">
                        {message.text}
                      </div>

                      {/* Interactive MCQs if present */}
                      {message.metadata?.mcqs && message.metadata.mcqs.length > 0 && (
                        <div
                          className={`mt-4 pt-3 border-t space-y-4 ${
                            isDarkMode ? "border-slate-800" : "border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                            <HelpCircle className="w-4 h-4" />
                            Interactive Quick Quiz ({message.metadata.mcqs.length} Questions)
                          </div>
                          {message.metadata.mcqs.map((mcq, qIdx) => {
                            const selectedAnswer = userMcqAnswers[mcq.id];
                            const isAnswered = selectedAnswer !== undefined;

                            return (
                              <div
                                key={mcq.id}
                                className={`p-3.5 rounded-xl border text-xs space-y-2.5 ${
                                  isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"
                                }`}
                              >
                                <div className="font-semibold text-slate-100 flex items-start gap-2">
                                  <span className="text-emerald-400 font-mono">Q{qIdx + 1}.</span>
                                  <span>{mcq.question}</span>
                                </div>
                                <div className="space-y-1.5 pl-5">
                                  {mcq.options.map((opt, oIdx) => {
                                    const isChosen = selectedAnswer === oIdx;
                                    const isCorrect = mcq.correctIndex === oIdx;
                                    let btnStyle = isDarkMode
                                      ? "bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500"
                                      : "bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300";

                                    if (isAnswered) {
                                      if (isCorrect) {
                                        btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-medium";
                                      } else if (isChosen) {
                                        btnStyle = "bg-rose-500/20 border-rose-500 text-rose-300";
                                      }
                                    }

                                    return (
                                      <button
                                        key={oIdx}
                                        onClick={() => handleSelectMcq(mcq.id, oIdx)}
                                        className={`w-full text-left px-3 py-1.5 rounded-lg border transition-all flex items-center justify-between ${btnStyle}`}
                                      >
                                        <span>
                                          <span className="font-mono mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                                          {opt}
                                        </span>
                                        {isAnswered && isCorrect && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                                      </button>
                                    );
                                  })}
                                </div>
                                {isAnswered && (
                                  <div
                                    className={`mt-2 p-2 rounded-lg text-[11px] leading-relaxed ${
                                      selectedAnswer === mcq.correctIndex
                                        ? "bg-emerald-950/40 text-emerald-300 border border-emerald-800/40"
                                        : "bg-amber-950/40 text-amber-300 border border-amber-800/40"
                                    }`}
                                  >
                                    <span className="font-semibold">Explanation: </span>
                                    {mcq.explanation}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Interactive Flashcards if present */}
                      {message.metadata?.flashcards && message.metadata.flashcards.length > 0 && (
                        <div
                          className={`mt-4 pt-3 border-t space-y-3 ${
                            isDarkMode ? "border-slate-800" : "border-slate-200"
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                            <BookOpen className="w-4 h-4" />
                            Revision Flashcards ({message.metadata.flashcards.length} Cards)
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {message.metadata.flashcards.map((card, cIdx) => {
                              const isFlipped = !!flippedCards[card.id];
                              return (
                                <div
                                  key={card.id}
                                  onClick={() => handleToggleFlashcard(card.id)}
                                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all hover:scale-[1.01] ${
                                    isFlipped
                                      ? isDarkMode
                                        ? "bg-emerald-950/30 border-emerald-600/40 text-emerald-200"
                                        : "bg-emerald-50 border-emerald-300 text-emerald-900"
                                      : isDarkMode
                                      ? "bg-slate-900/70 border-slate-800 text-slate-300"
                                      : "bg-white border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5 font-mono">
                                    <span>CARD #{cIdx + 1} {card.category ? `· ${card.category}` : ""}</span>
                                    <span className="text-emerald-400 font-sans flex items-center gap-1">
                                      <Eye className="w-3 h-3" />
                                      {isFlipped ? "Click to Flip Concept" : "Click to Reveal Answer"}
                                    </span>
                                  </div>
                                  <div className="font-medium text-sm leading-relaxed">
                                    {isFlipped ? card.back : card.front}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Unified Search Results inside message if present */}
                      {message.metadata?.searchResults && message.metadata.searchResults.length > 0 && (
                        <div
                          className={`mt-3 pt-3 border-t space-y-2 ${
                            isDarkMode ? "border-slate-800" : "border-slate-200"
                          }`}
                        >
                          <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                            <Search className="w-3.5 h-3.5" />
                            Matched Campus Records ({message.metadata.searchResults.length}):
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {message.metadata.searchResults.map((res) => (
                              <div
                                key={res.id}
                                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                                  isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"
                                }`}
                              >
                                <div className="truncate">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                      {res.category}
                                    </span>
                                    <span className="font-medium text-slate-200 truncate">{res.title}</span>
                                  </div>
                                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{res.subtitle}</p>
                                </div>
                                <button
                                  onClick={() => handleNavigateTab(res.deepLinkTab)}
                                  className="shrink-0 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1"
                                >
                                  Open
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive Deep-Link Action Button if present */}
                      {message.metadata?.actionTab && (
                        <div className="pt-2 flex items-center gap-3">
                          <button
                            onClick={() => handleNavigateTab(message.metadata!.actionTab!)}
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 transition-all hover:translate-x-0.5"
                          >
                            <span>{message.metadata.actionLabel || `Open ${message.metadata.actionTab}`}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Message Footer: Timestamp, Grounding Source & Actions */}
                      <div
                        className={`pt-2 border-t flex flex-wrap items-center justify-between text-[11px] gap-2 ${
                          isUser
                            ? "border-emerald-500/30 text-emerald-100"
                            : isDarkMode
                            ? "border-slate-800 text-slate-400"
                            : "border-slate-200 text-slate-500"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{message.timestamp}</span>
                          {!isUser && message.metadata?.source && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/80 text-emerald-400 border border-slate-700 flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              {message.metadata.source === "grounded_erp"
                                ? "Live ERP Grounded"
                                : message.metadata.source === "document_assistant"
                                ? "Document Processor"
                                : "Gemini 2.0 Flash"}
                            </span>
                          )}
                        </div>

                        {!isUser && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleCopyMessage(message.text, message.id)}
                              className="p-1 rounded hover:bg-slate-800 transition-colors"
                              title="Copy response"
                            >
                              {copiedMsgId === message.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-slate-400 hover:text-slate-200" />
                              )}
                            </button>
                            <button
                              onClick={() => handleFeedback(message.id, "helpful")}
                              className={`p-1 rounded hover:bg-slate-800 transition-colors ${
                                message.feedback === "helpful" ? "text-emerald-400" : "text-slate-400"
                              }`}
                              title="Helpful"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleFeedback(message.id, "unhelpful")}
                              className={`p-1 rounded hover:bg-slate-800 transition-colors ${
                                message.feedback === "unhelpful" ? "text-rose-400" : "text-slate-400"
                              }`}
                              title="Unhelpful"
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Follow-up Question Chips */}
                      {message.metadata?.suggestedFollowUps && message.metadata.suggestedFollowUps.length > 0 && (
                        <div className="pt-2 flex flex-wrap gap-1.5">
                          {message.metadata.suggestedFollowUps.map((followUp, fIdx) => (
                            <button
                              key={fIdx}
                              onClick={() => handleSendChat(followUp)}
                              className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                                isDarkMode
                                  ? "bg-slate-900/60 border-slate-700/60 text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300"
                                  : "bg-white border-slate-300 text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                              }`}
                            >
                              💬 {followUp}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isGenerating && (
                <div className="flex gap-3.5 items-center">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shrink-0 animate-pulse">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div
                    className={`p-4 rounded-2xl rounded-tl-none border text-xs flex items-center gap-3 ${
                      isDarkMode ? "bg-[#111A2E] border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>Introspecting live Smart Campus ERP databases & generating verified answer...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div
              className={`p-4 border-t ${
                isDarkMode ? "bg-[#090E17] border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChat();
                }}
                className="flex items-center gap-3"
              >
                <button
                  type="button"
                  onClick={() => setActiveMode("document")}
                  className={`p-2.5 rounded-xl border transition-colors ${
                    isDarkMode
                      ? "border-slate-800 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/40 bg-slate-900/60"
                      : "border-slate-200 text-slate-600 hover:text-emerald-600 hover:border-emerald-300 bg-white"
                  }`}
                  title="Attach or Analyze Document"
                >
                  <Upload className="w-4 h-4" />
                </button>

                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputQuery}
                    onChange={(e) => setInputQuery(e.target.value)}
                    placeholder={
                      userRole === "student"
                        ? "Ask about assignments, timetable, attendance, exams, fees, or lecture topics..."
                        : userRole === "faculty"
                        ? "Ask about assignment submissions, teaching timetable, syllabus progress, or attendance..."
                        : "Ask about university enrollment, department statistics, fee collections, or staff..."
                    }
                    disabled={isGenerating}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all ${
                      isDarkMode
                        ? "bg-[#0F172A] border-slate-800 text-slate-100 placeholder-slate-500"
                        : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={!inputQuery.trim() || isGenerating}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 2: ACADEMIC DOCUMENT ASSISTANT */}
      {/* ==================================================================== */}
      {activeMode === "document" && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-400" />
                  AI Academic Document & Notes Analyzer
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Upload lecture notes, unit modules, or syllabi to generate structured summaries, simplified analogies,
                  5 interactive MCQs, or 6 revision flashcards.
                </p>
              </div>

              {/* Sample Preloaders */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Load Sample:</span>
                <button
                  onClick={() => handleLoadSampleDocument("os")}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    isDarkMode
                      ? "border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500"
                      : "border-slate-300 bg-white text-slate-700 hover:border-emerald-600"
                  }`}
                >
                  Operating Systems
                </button>
                <button
                  onClick={() => handleLoadSampleDocument("dsa")}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    isDarkMode
                      ? "border-slate-700 bg-slate-800 text-slate-300 hover:border-emerald-500"
                      : "border-slate-300 bg-white text-slate-700 hover:border-emerald-600"
                  }`}
                >
                  Data Structures
                </button>
              </div>
            </div>

            {/* Document Input Section */}
            <div
              className={`p-5 rounded-2xl border space-y-4 ${
                isDarkMode ? "bg-[#0F172A] border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Document Title / Topic Name
                  </label>
                  <input
                    type="text"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. Operating Systems: Unit 3 Memory Management"
                    className={`w-full px-3.5 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                      isDarkMode
                        ? "bg-[#0B1220] border-slate-800 text-slate-100 placeholder-slate-500"
                        : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Upload File (.txt, .md, .pdf, .docx)
                  </label>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    accept=".txt,.md,.pdf,.docx,.doc,.json"
                    className={`w-full px-3 py-1.5 rounded-xl text-xs border cursor-pointer ${
                      isDarkMode ? "bg-[#0B1220] border-slate-800 text-slate-300" : "bg-white border-slate-300 text-slate-700"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Document Content or Lecture Slides Text
                </label>
                <textarea
                  rows={6}
                  value={docContent}
                  onChange={(e) => setDocContent(e.target.value)}
                  placeholder="Paste lecture text, syllabus units, or reading material here..."
                  className={`w-full p-3.5 rounded-xl text-xs font-mono leading-relaxed border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                    isDarkMode
                      ? "bg-[#0B1220] border-slate-800 text-slate-200 placeholder-slate-500"
                      : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
              </div>

              {/* Task Selection */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Select AI Processing Task
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: "summarize", label: "Executive Summary", icon: FileText },
                    { id: "explain", label: "Key Points & Intuition", icon: Sparkles },
                    { id: "mcq", label: "Generate 5 MCQs", icon: HelpCircle },
                    { id: "flashcards", label: "6 Flashcards", icon: BookOpen },
                    { id: "qa", label: "Custom Q&A", icon: Bot },
                  ].map((task) => {
                    const isSelected = docTask === task.id;
                    const IconComp = task.icon;
                    return (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => setDocTask(task.id as any)}
                        className={`p-2.5 rounded-xl border text-xs font-medium flex flex-col items-center justify-center gap-1.5 transition-all ${
                          isSelected
                            ? "bg-emerald-600 text-white border-emerald-500 shadow-sm"
                            : isDarkMode
                            ? "bg-[#0B1220] border-slate-800 text-slate-300 hover:border-slate-700"
                            : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span>{task.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {docTask === "qa" && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Your Specific Question About This Document
                  </label>
                  <input
                    type="text"
                    value={docQuestion}
                    onChange={(e) => setDocQuestion(e.target.value)}
                    placeholder="e.g. What is Belady's Anomaly and which page replacement algorithm experiences it?"
                    className={`w-full px-3.5 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${
                      isDarkMode
                        ? "bg-[#0B1220] border-slate-800 text-slate-100 placeholder-slate-500"
                        : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleAnalyzeDocument}
                  disabled={docAnalyzing || !docContent.trim()}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                >
                  {docAnalyzing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Analyzing Document...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Run AI Analysis
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Document Analysis Output Section */}
            {docResult && (
              <div
                className={`p-6 rounded-2xl border space-y-6 ${
                  isDarkMode ? "bg-[#0F172A] border-slate-800" : "bg-white border-slate-200 shadow-sm"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-inherit">
                  <div>
                    <h4 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Analysis Results: {docResult.documentTitle}
                    </h4>
                    <span className="text-[11px] text-slate-400">Processed via {docResult.source}</span>
                  </div>
                  <button
                    onClick={handleSendDocResultToChat}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Export to Active Chat
                  </button>
                </div>

                {/* Summary Output */}
                {docResult.summary && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Executive Summary</h5>
                    <p className="text-xs leading-relaxed text-slate-200 whitespace-pre-line bg-slate-900/40 p-4 rounded-xl border border-slate-800">
                      {docResult.summary}
                    </p>
                  </div>
                )}

                {/* Simplified Analogy & Intuition */}
                {docResult.simplifiedExplanation && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Simplified Analogy & Concept Intuition
                    </h5>
                    <p className="text-xs leading-relaxed text-slate-200 whitespace-pre-line bg-emerald-950/20 p-4 rounded-xl border border-emerald-800/30">
                      {docResult.simplifiedExplanation}
                    </p>
                  </div>
                )}

                {/* Key Points */}
                {docResult.keyPoints && docResult.keyPoints.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Core Takeaways</h5>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {docResult.keyPoints.map((pt, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span className="text-emerald-400">•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Q&A Answer */}
                {docResult.qaAnswer && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Direct Answer</h5>
                    <p className="text-xs leading-relaxed text-slate-200 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                      {docResult.qaAnswer}
                    </p>
                  </div>
                )}

                {/* 5 MCQs */}
                {docResult.mcqs && docResult.mcqs.length > 0 && (
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      5 Practice Multiple-Choice Questions
                    </h5>
                    <div className="space-y-3">
                      {docResult.mcqs.map((mcq, mIdx) => {
                        const selectedAnswer = userMcqAnswers[mcq.id];
                        const isAnswered = selectedAnswer !== undefined;

                        return (
                          <div
                            key={mcq.id}
                            className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/60 text-xs space-y-2"
                          >
                            <div className="font-semibold text-slate-100 flex items-start gap-2">
                              <span className="text-emerald-400 font-mono">Q{mIdx + 1}.</span>
                              <span>{mcq.question}</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pl-5">
                              {mcq.options.map((opt, oIdx) => {
                                const isCorrect = mcq.correctIndex === oIdx;
                                const isChosen = selectedAnswer === oIdx;
                                let btnStyle = "bg-slate-800/60 border-slate-700 text-slate-300";

                                if (isAnswered) {
                                  if (isCorrect) {
                                    btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-300 font-medium";
                                  } else if (isChosen) {
                                    btnStyle = "bg-rose-500/20 border-rose-500 text-rose-300";
                                  }
                                }

                                return (
                                  <button
                                    key={oIdx}
                                    onClick={() => handleSelectMcq(mcq.id, oIdx)}
                                    className={`text-left px-3 py-1.5 rounded-lg border transition-all flex items-center justify-between ${btnStyle}`}
                                  >
                                    <span>
                                      <span className="font-mono mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                                      {opt}
                                    </span>
                                    {isAnswered && isCorrect && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                                  </button>
                                );
                              })}
                            </div>
                            {isAnswered && (
                              <div className="mt-2 p-2 rounded-lg bg-emerald-950/30 text-emerald-300 border border-emerald-800/30 text-[11px]">
                                <span className="font-semibold">Explanation: </span>
                                {mcq.explanation}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 6 Flashcards */}
                {docResult.flashcards && docResult.flashcards.length > 0 && (
                  <div className="space-y-3">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      6 Quick-Revision Flashcards
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {docResult.flashcards.map((card, cIdx) => {
                        const isFlipped = !!flippedCards[card.id];
                        return (
                          <div
                            key={card.id}
                            onClick={() => handleToggleFlashcard(card.id)}
                            className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all hover:scale-[1.01] ${
                              isFlipped
                                ? "bg-emerald-950/30 border-emerald-600/40 text-emerald-200"
                                : "bg-slate-900/60 border-slate-800 text-slate-300"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1.5 font-mono">
                              <span>FLASHCARD #{cIdx + 1} {card.category ? `· ${card.category}` : ""}</span>
                              <span className="text-emerald-400 font-sans flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                {isFlipped ? "Click for Question" : "Click for Answer"}
                              </span>
                            </div>
                            <div className="font-medium text-sm leading-relaxed">
                              {isFlipped ? card.back : card.front}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODE 3: UNIFIED CAMPUS MULTI-ENTITY SEARCH */}
      {/* ==================================================================== */}
      {activeMode === "search" && (
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Search className="w-5 h-5 text-emerald-400" />
                Unified Campus Search Engine
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Instant indexed lookup across Students, Faculty, Departments, Subjects, Assignments, Lecture Notes,
                Syllabi, Calendar Events, Timetables, and Fee Invoices.
              </p>
            </div>

            {/* Search Input Bar */}
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handlePerformSearch(e.target.value)}
                placeholder="Search by student name, faculty, course code (e.g. CS501), assignment, or holiday..."
                className={`w-full pl-12 pr-10 py-3.5 rounded-2xl text-sm border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 shadow-sm ${
                  isDarkMode
                    ? "bg-[#0F172A] border-slate-800 text-slate-100 placeholder-slate-500"
                    : "bg-white border-slate-300 text-slate-900 placeholder-slate-400"
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => handlePerformSearch("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              {searchCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleSelectSearchCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all ${
                    searchCategory === cat
                      ? "bg-emerald-600 text-white border-emerald-500 font-semibold shadow-sm"
                      : isDarkMode
                      ? "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                      : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Results Display */}
            {searchQuery.trim() ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                  <span>Found {searchResults.length} matching campus record(s)</span>
                  {userRole !== "admin" && (
                    <span className="text-[11px] text-slate-500">
                      RBAC Protected: Displaying records authorized for {userRole} role
                    </span>
                  )}
                </div>

                {searchResults.length === 0 ? (
                  <div
                    className={`p-12 text-center rounded-2xl border space-y-3 ${
                      isDarkMode ? "bg-[#0F172A] border-slate-800" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <Search className="w-8 h-8 text-slate-500 mx-auto" />
                    <h4 className="text-sm font-semibold text-slate-300">No matching campus records found</h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Try adjusting your keywords, searching for course codes (e.g. CS501, CS502), or switching category
                      filters.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {searchResults.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 rounded-xl border transition-all hover:border-emerald-500/40 flex items-center justify-between gap-4 ${
                          isDarkMode ? "bg-[#0F172A] border-slate-800" : "bg-white border-slate-200 shadow-sm"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {item.category}
                            </span>
                            {item.badge && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs font-semibold text-slate-100 truncate">{item.title}</h4>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.subtitle}</p>
                        </div>

                        <button
                          onClick={() => handleNavigateTab(item.deepLinkTab)}
                          className="shrink-0 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 shadow-sm transition-colors"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`p-12 text-center rounded-2xl border space-y-4 ${
                  isDarkMode ? "bg-[#0F172A] border-slate-800" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                  <Search className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-slate-200">Search University Data Across All Modules</h4>
                  <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                    Query any student name, faculty directory, course syllabus, assignment deadlines, or fee accounts to
                    instantly locate records and navigate to the relevant ERP desk.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {["Operating Systems", "CS501", "Dr. Anita Sharma", "Mid-Term", "Tuition Fee"].map((quick, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => handlePerformSearch(quick)}
                      className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                        isDarkMode
                          ? "bg-slate-800/60 border-slate-700 text-slate-300 hover:border-emerald-500"
                          : "bg-white border-slate-300 text-slate-700 hover:border-emerald-600"
                      }`}
                    >
                      Search "{quick}"
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
