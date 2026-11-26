import React, { useState, useEffect } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  ExternalLink,
  ShieldAlert,
  CalendarCheck,
  Award,
  Layers,
  X,
  Megaphone,
} from "lucide-react";
import type { TabId, Role } from "@/types";
import type { SmartNotification } from "./types";
import { adminErpService } from "@/services/adminErpService";
import { adminAdvancedErpService } from "@/services/adminAdvancedErpService";
import { useToast } from "@/context/ToastContext";

interface NotificationCenterProps {
  role: Role;
  onNavigate: (tabId: TabId) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ role, onNavigate, isOpen, onClose }: NotificationCenterProps) {
  const { notify } = useToast();
  const [notifications, setNotifications] = useState<SmartNotification[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    // Generate real notifications from ERP services
    const items: SmartNotification[] = [];

    if (role === "admin") {
      const deficits = adminErpService.getAttendanceDeficitStudents();
      if (deficits.length > 0) {
        items.push({
          id: "notif-def-1",
          title: "Attendance Deficit Action Required",
          message: `${deficits.length} students are below the mandatory 75% attendance threshold. Formal warning letters pending.`,
          category: "deficit",
          timestamp: "10 mins ago",
          isRead: false,
          targetTab: "admin_attendance",
          priority: "urgent",
        });
      }

      const workflows = adminAdvancedErpService.getWorkflowItems().filter((w) => w.status === "Pending");
      if (workflows.length > 0) {
        items.push({
          id: "notif-wf-1",
          title: "Central Approval Workflows Pending",
          message: `${workflows.length} institutional requests (Leave, POs, Add/Drop) are awaiting administrative sanction.`,
          category: "workflow",
          timestamp: "25 mins ago",
          isRead: false,
          targetTab: "admin_workflows",
          priority: "high",
        });
      }

      const tickets = adminErpService.getTickets().filter((t) => t.status === "Open");
      if (tickets.length > 0) {
        items.push({
          id: "notif-tkt-1",
          title: "New Student Support Grievances",
          message: `${tickets.length} open grievance tickets logged in the Central Support Desk.`,
          category: "general",
          timestamp: "1 hour ago",
          isRead: false,
          targetTab: "admin_communications",
          priority: "medium",
        });
      }
    } else if (role === "faculty") {
      items.push({
        id: "notif-fac-1",
        title: "Today's Attendance Verification",
        message: "Computer Networks (CS601) lecture at 10:30 AM is ready for student attendance submission.",
        category: "academic",
        timestamp: "Just now",
        isRead: false,
        targetTab: "faculty_mark_attendance",
        priority: "high",
      });

      items.push({
        id: "notif-fac-2",
        title: "Mid-Term CIE 2 Exam Schedules",
        message: "Question paper submission deadline for Mid-Term Exam 2 is approaching on Friday.",
        category: "academic",
        timestamp: "2 hours ago",
        isRead: false,
        targetTab: "faculty_exams",
        priority: "medium",
      });
    } else {
      // Student
      items.push({
        id: "notif-stu-1",
        title: "Mid-Term 1 Marks Released",
        message: "Your continuous internal evaluation (CIE) scores for Unit Tests have been verified by the Faculty.",
        category: "academic",
        timestamp: "30 mins ago",
        isRead: false,
        targetTab: "grades_performance",
        priority: "high",
      });

      items.push({
        id: "notif-stu-2",
        title: "Campus Recruitment Drive Notice",
        message: "Microsoft India R&D campus placement application window is open until 15-Feb for CSE/ECE.",
        category: "general",
        timestamp: "2 hours ago",
        isRead: false,
        targetTab: "placements",
        priority: "medium",
      });
    }

    // Include common campus notices
    const notices = adminErpService.getNotices().slice(0, 2);
    notices.forEach((n) => {
      items.push({
        id: `notif-notice-${n.id}`,
        title: n.title,
        message: n.content.substring(0, 90) + "...",
        category: "general",
        timestamp: n.publishedDate,
        isRead: true,
        targetTab: role === "admin" ? "admin_communications" : "announcements",
        priority: "low",
      });
    });

    setNotifications(items);
  }, [role]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    notify("All notifications marked as read");
  };

  const markItemAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const filtered = notifications.filter((n) => {
    if (activeCategory === "all") return true;
    return n.category === activeCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end sm:p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full sm:max-w-md h-full sm:h-auto sm:max-h-[85vh] rounded-none sm:rounded-2xl border shadow-2xl flex flex-col overflow-hidden"
        style={{ backgroundColor: "var(--theme-card-bg)", borderColor: "var(--theme-border)" }}
      >
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: "var(--theme-border)" }}>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center font-bold">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <span>Notification Center</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.2 rounded-full text-[10px] font-mono font-bold bg-rose-500 text-white">
                    {unreadCount} new
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400">Live operational & academic alerts stream</p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-cyan-400 hover:bg-cyan-500/10 transition-colors flex items-center space-x-1"
                title="Mark all as read"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex border-b px-4 py-2 gap-2 text-xs" style={{ borderColor: "var(--theme-border)" }}>
          {[
            { id: "all", label: "All Alerts" },
            { id: "deficit", label: "Deficits" },
            { id: "workflow", label: "Workflows" },
            { id: "academic", label: "Academics" },
            { id: "general", label: "Notices" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
                activeCategory === tab.id
                  ? "bg-cyan-500/20 text-cyan-300 font-bold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 divide-y divide-slate-800/40">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">No notifications in this category.</div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  markItemAsRead(item.id);
                  if (item.targetTab) {
                    onNavigate(item.targetTab);
                    onClose();
                  }
                }}
                className={`p-3 rounded-xl transition-all cursor-pointer relative group ${
                  !item.isRead
                    ? "bg-slate-800/50 hover:bg-slate-800/80 border border-slate-700/60"
                    : "hover:bg-slate-800/30"
                }`}
              >
                {!item.isRead && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 absolute top-3 right-3 shadow-sm shadow-cyan-400/50" />
                )}
                <div className="flex items-start space-x-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      item.priority === "urgent"
                        ? "bg-rose-500/15 text-rose-400"
                        : item.priority === "high"
                        ? "bg-amber-500/15 text-amber-400"
                        : "bg-cyan-500/15 text-cyan-400"
                    }`}
                  >
                    {item.category === "deficit" ? (
                      <ShieldAlert className="w-3.5 h-3.5" />
                    ) : item.category === "workflow" ? (
                      <Layers className="w-3.5 h-3.5" />
                    ) : item.category === "academic" ? (
                      <Award className="w-3.5 h-3.5" />
                    ) : (
                      <Megaphone className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pr-4">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="text-xs font-bold text-slate-200 truncate">{item.title}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed mb-1.5 line-clamp-2">{item.message}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>{item.timestamp}</span>
                      {item.targetTab && (
                        <span className="text-cyan-400 font-semibold group-hover:underline flex items-center space-x-1">
                          <span>View Module</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
