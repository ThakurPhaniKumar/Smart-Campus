import { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  Trash2,
  Minimize2,
  Maximize2,
  ArrowRight,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { aiAssistantService, AIChatMessage } from "@/services/aiAssistantService";
import type { TabId } from "@/types";

export function AIChatBot() {
  const { profile } = useAuth();
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userRole = profile?.role || "student";
  const userId = profile?.id || profile?.student_data?.rollNo || profile?.institution_id || "guest_user";
  const userName = profile?.full_name || "Campus Member";

  const [messages, setMessages] = useState<AIChatMessage[]>(() => [
    {
      id: "m-welcome",
      sender: "assistant",
      text: `Hello ${userName.split(" ")[0]}! 👋 I am your **Smart Campus AI Assistant**.\n\n` +
        `I am grounded in live university databases. Ask me anything about:\n` +
        (userRole === "student"
          ? `• **Pending assignments** & upcoming deadlines\n• **Attendance %** & safe bunk buffers\n• **Class timetable & lab slots**\n• **Fee balance & receipts**\n• **Mid-term exam schedules** & academic calendar`
          : userRole === "faculty"
          ? `• **Assignment submission statistics** & pending evaluations\n• **Teaching schedule** & room allocations\n• **Student attendance alerts** (<75% deficit)\n• **Syllabus coverage milestones**`
          : `• **Master registry:** Enrolled students & faculty counts\n• **Fee collection** & total dues overview\n• **Attendance deficits** & pending administrative workflows`),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      metadata: {
        source: "grounded_erp",
        suggestedFollowUps: aiAssistantService.getSuggestedPromptsForRole(userRole).slice(0, 3),
      },
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized, isTyping]);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
      setIsMinimized(false);
    };
    window.addEventListener("unipulse_open_ai_chat", handleOpen);
    return () => window.removeEventListener("unipulse_open_ai_chat", handleOpen);
  }, []);

  const handleNavigateToFullscreen = () => {
    setIsOpen(false);
    const targetTab: TabId = userRole === "admin" ? "admin_ai" : "ai_assistant";
    window.dispatchEvent(new CustomEvent("smart_campus_navigate_tab", { detail: targetTab }));
  };

  const handleNavigateTab = (tab: TabId) => {
    window.dispatchEvent(new CustomEvent("smart_campus_navigate_tab", { detail: tab }));
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputValue).trim();
    if (!query || isTyping) return;

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      const response = await aiAssistantService.queryCampusAssistant({
        query,
        role: userRole,
        userId,
        userName,
        department: profile?.department,
        conversationHistory: messages,
      });

      setMessages((prev) => [...prev, response]);
    } catch {
      notify("Failed to query AI assistant. Using grounded fallback.");
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "assistant",
          text: "I was unable to reach the cloud provider, but all your local campus records remain accessible via the main navigation tabs.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          metadata: { source: "grounded_erp" },
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `w-${Date.now()}`,
        sender: "assistant",
        text: `Chat cleared. How can I assist you with your ${userRole} records?`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        metadata: {
          source: "grounded_erp",
          suggestedFollowUps: aiAssistantService.getSuggestedPromptsForRole(userRole).slice(0, 3),
        },
      },
    ]);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = aiAssistantService.getSuggestedPromptsForRole(userRole).slice(0, 6);

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="fixed bottom-6 right-6 z-40 p-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 border border-emerald-400/30 group"
          title="Open AI Smart Campus Assistant"
        >
          <div className="relative">
            <Bot className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-300 ring-2 ring-emerald-900 animate-ping" />
          </div>
          <span className="text-sm font-semibold tracking-wide pr-1 hidden sm:inline">AI Campus Copilot</span>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div
          className={`fixed right-4 md:right-6 bottom-4 md:bottom-6 z-50 rounded-2xl shadow-2xl border flex flex-col transition-all duration-300 overflow-hidden ${
            isMinimized
              ? "w-80 h-14"
              : "w-[94vw] sm:w-[460px] h-[580px] max-h-[85vh]"
          } ${
            isDarkMode ? "bg-[#0B1220] border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-800"
          }`}
        >
          {/* Header Bar */}
          <div
            className={`p-3.5 flex items-center justify-between border-b shrink-0 ${
              isDarkMode
                ? "bg-gradient-to-r from-[#0F172A] to-[#111A2E] border-slate-800"
                : "bg-slate-100 border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold flex items-center gap-1.5 text-slate-100">
                  AI Campus Assistant
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                </h3>
                <p className="text-[10px] text-slate-400">Grounded in live university ERP records</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {/* Expand to Full-Screen Dedicated Page */}
              <button
                onClick={handleNavigateToFullscreen}
                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800/60 transition-colors"
                title="Expand to Fullscreen Assistant View"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              {/* Minimize / Expand Drawer */}
              <button
                onClick={() => setIsMinimized((prev) => !prev)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
                title={isMinimized ? "Expand" : "Minimize"}
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>
              {/* Clear Chat */}
              {!isMinimized && (
                <button
                  onClick={handleClearChat}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/60 transition-colors"
                  title="Clear Chat History"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              {/* Close Drawer */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Messages Body */}
              <div
                className={`flex-1 overflow-y-auto p-4 space-y-4 ${
                  isDarkMode ? "bg-[#090E17]" : "bg-slate-50"
                }`}
              >
                {messages.map((m) => {
                  const isUser = m.sender === "user";
                  return (
                    <div key={m.id} className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}>
                      {!isUser && (
                        <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                          <Bot className="w-3.5 h-3.5" />
                        </div>
                      )}

                      <div
                        className={`max-w-[86%] rounded-2xl p-3.5 shadow-md space-y-2 ${
                          isUser
                            ? "bg-emerald-600 text-white rounded-tr-none text-xs"
                            : isDarkMode
                            ? "bg-[#111A2E] border border-slate-800 text-slate-200 rounded-tl-none text-xs"
                            : "bg-white border border-slate-200 text-slate-800 rounded-tl-none text-xs"
                        }`}
                      >
                        <div className="leading-relaxed whitespace-pre-wrap">{m.text}</div>

                        {/* Interactive Deep-Link Action Button */}
                        {m.metadata?.actionTab && (
                          <div className="pt-1.5">
                            <button
                              onClick={() => handleNavigateTab(m.metadata!.actionTab!)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1.5 shadow-sm transition-all hover:translate-x-0.5"
                            >
                              <span>{m.metadata.actionLabel || `Open ${m.metadata.actionTab}`}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        )}

                        {/* Search Results Snippet */}
                        {m.metadata?.searchResults && m.metadata.searchResults.length > 0 && (
                          <div className="space-y-1.5 pt-1 border-t border-inherit">
                            <div className="text-[10px] font-bold text-emerald-400">Matching Records:</div>
                            {m.metadata.searchResults.slice(0, 3).map((res) => (
                              <div
                                key={res.id}
                                className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-2"
                              >
                                <div className="truncate">
                                  <div className="font-semibold text-slate-200 truncate">{res.title}</div>
                                  <div className="text-[10px] text-slate-400 truncate">{res.subtitle}</div>
                                </div>
                                <button
                                  onClick={() => handleNavigateTab(res.deepLinkTab)}
                                  className="shrink-0 p-1 rounded bg-emerald-600 text-white"
                                  title="View Record"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Footer info: Timestamp & Copy */}
                        <div
                          className={`flex items-center justify-between text-[10px] pt-1 border-t ${
                            isUser ? "border-emerald-500/30 text-emerald-100" : "border-slate-800 text-slate-500"
                          }`}
                        >
                          <span>{m.timestamp}</span>
                          {!isUser && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleCopy(m.text, m.id)}
                                className="hover:text-slate-200 transition-colors"
                                title="Copy"
                              >
                                {copiedId === m.id ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {isUser && (
                        <div className="w-7 h-7 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex gap-2.5 items-center">
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shrink-0">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                    <div
                      className={`p-3 rounded-2xl rounded-tl-none border text-xs flex items-center gap-2 ${
                        isDarkMode ? "bg-[#111A2E] border-slate-800 text-slate-300" : "bg-white border-slate-200 text-slate-700"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      <span>Introspecting live university records...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Prompts Carousel */}
              <div
                className={`px-3 py-2 border-t overflow-x-auto flex items-center gap-1.5 scrollbar-none shrink-0 ${
                  isDarkMode ? "bg-[#090E17] border-slate-800" : "bg-slate-100 border-slate-200"
                }`}
              >
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className={`whitespace-nowrap px-2.5 py-1 rounded-lg border text-[11px] font-medium transition shrink-0 ${
                      isDarkMode
                        ? "bg-slate-900 border-slate-800 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                        : "bg-white border-slate-200 text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                    }`}
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Input Area */}
              <div
                className={`p-3 border-t flex items-center gap-2 shrink-0 ${
                  isDarkMode ? "bg-[#0B1220] border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about assignments, timetable, exams, fees..."
                  className={`flex-1 rounded-xl px-3.5 py-2.5 text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition ${
                    isDarkMode
                      ? "bg-[#0F172A] border-slate-800 text-slate-100 placeholder-slate-500"
                      : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!inputValue.trim() || isTyping}
                  className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white transition shadow-md shadow-emerald-950/40"
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
