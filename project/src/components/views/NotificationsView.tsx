import { useState } from "react";
import {
  CheckCheck,
  Trash2,
  Calendar,
  AlertTriangle,
  BookOpen,
  CreditCard,
  Briefcase,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";

interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  category: "Academic" | "Attendance" | "Fees" | "Library" | "Placements";
  read: boolean;
  priority: "High" | "Medium" | "Normal";
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "NOTIF-1",
    title: "Continuous Assessment Exam (Mid-Term II) Dates Released",
    detail: "Examination office has published the timetable for Semester VI. Exams begin on Oct 24, 2026.",
    time: "15 minutes ago",
    category: "Academic",
    read: false,
    priority: "High",
  },
  {
    id: "NOTIF-2",
    title: "Attendance Warning: CS602 (Transformer Neural Networks)",
    detail: "Your attendance in CS602 is at 73.5% (short of 75% cutoff). Please attend upcoming tutorial classes to avoid exam debarment.",
    time: "2 hours ago",
    category: "Attendance",
    read: false,
    priority: "High",
  },
  {
    id: "NOTIF-3",
    title: "Library Due Date Reminder: Operating System Concepts",
    detail: "Active loan due in 8 days (Nov 15). Renew online from the Library portal to avoid overdue fines.",
    time: "5 hours ago",
    category: "Library",
    read: false,
    priority: "Medium",
  },
  {
    id: "NOTIF-4",
    title: "NVIDIA Placement Drive Registration Open",
    detail: "B.Tech CSE eligible students can apply with ATS resume before Oct 18, 2026. CTC: ₹32.0 LPA.",
    time: "Yesterday, 4:30 PM",
    category: "Placements",
    read: true,
    priority: "High",
  },
  {
    id: "NOTIF-5",
    title: "Hostel & Mess Amenities Fee Receipt Generated",
    detail: "Your payment of ₹32,000 via UPI (Transaction ID: SC-UPI-8849) has been reconciled. Receipt is available for download.",
    time: "Oct 10, 2026",
    category: "Fees",
    read: true,
    priority: "Normal",
  },
];

export function NotificationsView() {
  const { isNatureDark } = useTheme();
  const { notify } = useToast();

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<"All" | "Unread" | "Academic" | "Attendance" | "Fees" | "Library" | "Placements">("All");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === "All") return true;
    if (filter === "Unread") return !n.read;
    return n.category === filter;
  });

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    notify("All notifications marked as read.");
  };

  const clearAll = () => {
    setNotifications([]);
    notify("Notification tray cleared.");
  };

  const toggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const getCategoryIcon = (category: NotificationItem["category"]) => {
    switch (category) {
      case "Attendance":
        return <AlertTriangle size={15} className="text-amber-500" />;
      case "Fees":
        return <CreditCard size={15} className="text-emerald-500" />;
      case "Library":
        return <BookOpen size={15} className="text-blue-500" />;
      case "Placements":
        return <Briefcase size={15} className="text-purple-500" />;
      case "Academic":
      default:
        return <Calendar size={15} className="text-cyan-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section
        className={`relative overflow-hidden rounded-[2rem] border p-6 md:p-8 transition-all ${
          isNatureDark
            ? "border-slate-800 bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white"
            : "border-[#BFDBFE] bg-gradient-to-br from-[#EEF4FF] via-white to-[#DBEAFE]/40 text-[#172554]"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider ${
                  isNatureDark
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "bg-blue-100 text-blue-700 border border-blue-200"
                }`}
              >
                Alerts & Dispatch Tray
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-500 text-white">
                  {unreadCount} Unread
                </span>
              )}
            </div>
            <h2 className="text-2xl md:text-3xl font-black">Campus Notifications</h2>
            <p className={`text-xs md:text-sm ${isNatureDark ? "text-slate-400" : "text-slate-600"}`}>
              Immediate academic alerts, attendance thresholds, fee reconciliation, and placement updates.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={markAllRead}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isNatureDark
                  ? "bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/30"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
              }`}
            >
              <CheckCheck size={14} /> Mark all read
            </button>
            <button
              onClick={clearAll}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                isNatureDark
                  ? "border-slate-700 hover:bg-slate-800 text-slate-400"
                  : "border-slate-200 hover:bg-slate-100 text-slate-600"
              }`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {(["All", "Unread", "Academic", "Attendance", "Fees", "Library", "Placements"] as const).map(
          (cat) => {
            const isSelected = filter === cat;
            return (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? isNatureDark
                      ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20"
                      : "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    : isNatureDark
                    ? "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                    : "bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200"
                }`}
              >
                {cat}
                {cat === "Unread" && unreadCount > 0 && ` (${unreadCount})`}
              </button>
            );
          }
        )}
      </div>

      {/* Notifications List */}
      <div
        className={`rounded-3xl border divide-y overflow-hidden transition-all ${
          isNatureDark
            ? "border-slate-800 bg-slate-900/60 divide-slate-800"
            : "border-slate-200 bg-white divide-slate-100 shadow-sm"
        }`}
      >
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => toggleRead(item.id)}
            className={`p-4 md:p-5 flex items-start justify-between gap-4 cursor-pointer transition-all ${
              !item.read
                ? isNatureDark
                  ? "bg-[#0B1120]/80 hover:bg-[#0B1120]"
                  : "bg-blue-50/60 hover:bg-blue-50"
                : isNatureDark
                ? "hover:bg-slate-800/60 opacity-80"
                : "hover:bg-slate-50 opacity-80"
            }`}
          >
            <div className="flex items-start gap-3 flex-1">
              <div
                className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                  isNatureDark ? "bg-[#0B1120] border border-slate-800" : "bg-white border border-slate-200"
                }`}
              >
                {getCategoryIcon(item.category)}
              </div>

              <div className="space-y-1 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isNatureDark ? "bg-[#0B1120] text-cyan-300 border border-cyan-500/20" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.category}
                  </span>
                  <span className={`text-[11px] ${isNatureDark ? "text-slate-400" : "text-slate-400"}`}>
                    &bull; {item.time}
                  </span>
                  {!item.read && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  )}
                </div>

                <h4 className="text-sm font-bold leading-snug">{item.title}</h4>
                <p className={`text-xs ${isNatureDark ? "text-[#A7C4B5]" : "text-slate-600"}`}>
                  {item.detail}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-center shrink-0">
              <span className={`text-[11px] font-semibold ${item.read ? "opacity-50" : "text-cyan-500"}`}>
                {item.read ? "Mark unread" : "Mark read"}
              </span>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm opacity-60">
            No notifications in this category.
          </div>
        )}
      </div>
    </div>
  );
}
