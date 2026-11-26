import React, { useState, useRef, useEffect } from "react";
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
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { adminErpService } from "@/services/adminErpService";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  relatedData?: any;
}

const SAMPLE_QUESTIONS = [
  "How many students are currently enrolled?",
  "Which department has the lowest attendance?",
  "Show students below 75% attendance.",
  "How much fee has been collected this semester?",
  "Which examinations are upcoming?",
  "Show pending admission applications.",
  "Which faculty members have pending leave requests?",
];

export function AdminAIAssistantDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-welcome",
      sender: "ai",
      text: "Hello, Administrator! I am your **Smart Campus Executive AI Assistant**. I can query real-time ERP databases to retrieve enrolment figures, attendance deficits (<75%), fee collections, pending leave requests, examination schedules, and department distributions. How can I assist you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setLoading(true);

    try {
      const response = await adminErpService.queryAICampusAssistant(textToSend);
      const aiMsg: Message = {
        id: `msg-${Date.now() + 1}`,
        sender: "ai",
        text: response.answer,
        relatedData: response.relatedData,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      notify("Failed to retrieve response from AI engine");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-cyan-400" />
            <span>AI Campus Administrative Assistant & Analytics Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Natural language queries powered by live database introspection across university ERP domains
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>ERP Neural Link: Connected</span>
          </span>
        </div>
      </div>

      {/* Suggested Query Chips */}
      <div className="space-y-2">
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
          Frequently Inquired Executive Questions:
        </span>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(q)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700/80 bg-slate-800/40 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>{q}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Interface */}
      <div
        className={`rounded-3xl border shadow-2xl flex flex-col h-[560px] overflow-hidden ${
          isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((m) => {
            const isUser = m.sender === "user";
            return (
              <div key={m.id} className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                {!isUser && (
                  <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Bot className="w-5 h-5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs leading-relaxed ${
                    isUser
                      ? "bg-cyan-600 text-white font-medium rounded-tr-none shadow-md shadow-cyan-600/20"
                      : "bg-slate-800/80 border border-slate-700/70 text-slate-200 rounded-tl-none shadow"
                  }`}
                >
                  <div className="whitespace-pre-line leading-relaxed font-sans">{m.text}</div>

                  <span
                    className={`block text-[10px] mt-2 font-mono ${
                      isUser ? "text-cyan-200 text-right" : "text-slate-500 text-left"
                    }`}
                  >
                    {m.timestamp}
                  </span>
                </div>

                {isUser && (
                  <div className="w-9 h-9 rounded-2xl bg-slate-800 border border-slate-700 text-cyan-300 flex items-center justify-center font-bold text-xs shrink-0 shadow">
                    ADM
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 items-center text-xs text-slate-400">
              <div className="w-9 h-9 rounded-2xl bg-slate-800 flex items-center justify-center text-cyan-400 animate-spin">
                <RefreshCw className="w-4 h-4" />
              </div>
              <span className="font-mono animate-pulse">Querying ERP relational schemas & telemetry...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask anything about student attendance, fees, exams, leaves, or admissions..."
              className="flex-1 px-4 py-3 rounded-2xl border text-xs bg-slate-800/70 border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors shadow-inner"
            />

            <button
              type="submit"
              disabled={loading || !inputQuery.trim()}
              className="p-3 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-cyan-500/20 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
