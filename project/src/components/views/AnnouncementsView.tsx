import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pin,
  Download,
  FileText,
  Trash2,
  Eye,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  category: "Academic" | "Examinations" | "Placements" | "Events" | "Administrative";
  priority: "Urgent" | "Important" | "General";
  date: string;
  author: string;
  authorRole: string;
  department: string;
  isPinned?: boolean;
  attachmentName?: string;
  attachmentSize?: string;
}

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: "ANN-101",
    title: "Mid-Term II Examination Schedule & Hall Allotments Released",
    content: "The Continuous Assessment Examination (Mid-Term II) for 3rd and 4th Year B.Tech students will commence from October 24, 2026. Hall tickets and seating allotments are available in the Examinations tab. Students must carry valid institutional ID cards.",
    category: "Examinations",
    priority: "Urgent",
    date: "2026-10-12",
    author: "Controller of Examinations",
    authorRole: "Examination Office",
    department: "Academic Affairs",
    isPinned: true,
    attachmentName: "Mid_Term_II_Timetable_Oct2026.pdf",
    attachmentSize: "1.4 MB",
  },
  {
    id: "ANN-102",
    title: "NVIDIA & Google Cloud On-Campus Recruitment Drive (2026 Batch)",
    content: "Placement cell is organizing eligibility registration for NVIDIA Accelerated Systems & Google Cloud Solutions Architect roles. Minimum CGPA cutoff is 8.0 with zero active backlogs. Interested candidates must submit updated ATS resumes by Oct 18.",
    category: "Placements",
    priority: "Important",
    date: "2026-10-10",
    author: "Dr. K. R. Nambiar",
    authorRole: "Head, Training & Placements",
    department: "Placement Cell",
    isPinned: true,
    attachmentName: "Placement_Drive_JD_NVIDIA.pdf",
    attachmentSize: "850 KB",
  },
  {
    id: "ANN-103",
    title: "Annual Hackathon 'SmartHacks 2026' Registrations Open",
    content: "Registrations are now open for the 36-hour National Flagship Hackathon with tracks in Autonomous Systems, Generative AI, Sustainable Energy, and Smart Cities. Cash pool of ₹5,00,000 + incubation opportunities for top 3 teams.",
    category: "Events",
    priority: "General",
    date: "2026-10-08",
    author: "Innovation Cell",
    authorRole: "Faculty Coordinator",
    department: "Centre for Innovation",
    attachmentName: "SmartHacks_Guidelines.pdf",
    attachmentSize: "2.1 MB",
  },
  {
    id: "ANN-104",
    title: "National Holiday: Gandhi Jayanti & Library Hours Adjustment",
    content: "In observance of Gandhi Jayanti, all academic lectures and laboratories will remain suspended on October 2, 2026. Central Library reading rooms will remain open from 10:00 AM to 5:00 PM for self-study.",
    category: "Administrative",
    priority: "General",
    date: "2026-09-30",
    author: "Registrar Office",
    authorRole: "Administration",
    department: "Institutional Management",
  },
  {
    id: "ANN-105",
    title: "Submission Window for Course Re-evaluation & Grade Verification",
    content: "Students who wish to apply for grade re-evaluation or photocopy of answer scripts for Semester V exams can submit applications through the finance and exam desks until October 15.",
    category: "Academic",
    priority: "Important",
    date: "2026-09-28",
    author: "Dean, Academics",
    authorRole: "Academic Council",
    department: "Academic Affairs",
  },
];

export function AnnouncementsView() {
  const { isNatureDark } = useTheme();
  const { profile } = useAuth();
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();

  const isAdminOrFaculty = profile?.role === "admin" || profile?.role === "faculty";

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("smart_campus_announcements");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // ignore
        }
      }
    }
    return DEFAULT_ANNOUNCEMENTS;
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  useEffect(() => {
    localStorage.setItem("smart_campus_announcements", JSON.stringify(announcements));
  }, [announcements]);

  const categories = ["All", "Academic", "Examinations", "Placements", "Events", "Administrative"];

  const filtered = announcements.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.content.toLowerCase().includes(search.toLowerCase()) ||
      item.department.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleDelete = (id: string, title: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    notify(`Announcement "${title}" removed.`);
  };

  const handleTogglePin = (id: string) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isPinned: !a.isPinned } : a))
    );
    notify("Pinned status updated!");
  };

  const handleOpenDetailModal = (ann: AnnouncementItem) => {
    openModal(
      `Notice: ${ann.title}`,
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              ann.priority === "Urgent"
                ? "bg-red-500/20 text-red-400 border border-red-500/30"
                : ann.priority === "Important"
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                : "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
            }`}
          >
            {ann.priority.toUpperCase()}
          </span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {ann.category}
          </span>
          <span className="text-xs text-slate-400">&bull; {ann.date}</span>
        </div>

        <div className="text-xs text-slate-400 border-b border-slate-700/40 pb-2">
          Published by <strong className="text-slate-200">{ann.author}</strong> ({ann.authorRole}) &bull; {ann.department}
        </div>

        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{ann.content}</p>

        {ann.attachmentName && (
          <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-semibold text-slate-200">{ann.attachmentName}</span>
              <span className="text-[10px] text-slate-400">({ann.attachmentSize})</span>
            </div>
            <button
              onClick={() => notify(`Downloaded ${ann.attachmentName}`)}
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold flex items-center gap-1"
            >
              <Download size={12} /> Download
            </button>
          </div>
        )}
      </div>
    );
  };

  const handleOpenCreateModal = () => {
    let titleVal = "";
    let contentVal = "";
    let catVal: AnnouncementItem["category"] = "Academic";
    let priorityVal: AnnouncementItem["priority"] = "General";
    let deptVal = profile?.department || "Academic Affairs";
    let attachVal = "";

    openModal(
      "Publish Official Campus Announcement",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!titleVal.trim() || !contentVal.trim()) {
            notify("Please provide both title and announcement details.");
            return;
          }

          const newNotice: AnnouncementItem = {
            id: `ANN-${Date.now().toString().slice(-4)}`,
            title: titleVal,
            content: contentVal,
            category: catVal,
            priority: priorityVal,
            date: new Date().toISOString().split("T")[0],
            author: profile?.full_name || "Institutional Administration",
            authorRole: profile?.role === "admin" ? "Administrative Officer" : "Faculty Coordinator",
            department: deptVal,
            isPinned: priorityVal === "Urgent",
            attachmentName: attachVal ? attachVal : undefined,
            attachmentSize: attachVal ? "1.2 MB" : undefined,
          };

          setAnnouncements((prev) => [newNotice, ...prev]);
          closeModal();
          notify("Campus announcement published successfully!");
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Announcement Headline *</label>
          <input
            type="text"
            required
            placeholder="e.g. Schedule for Campus Placement Pre-Talks & Technical Assessment"
            onChange={(e) => (titleVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
            <select
              defaultValue="Academic"
              onChange={(e) => (catVal = e.target.value as AnnouncementItem["category"])}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="Academic">Academic</option>
              <option value="Examinations">Examinations</option>
              <option value="Placements">Placements</option>
              <option value="Events">Events</option>
              <option value="Administrative">Administrative</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Priority Level</label>
            <select
              defaultValue="General"
              onChange={(e) => (priorityVal = e.target.value as AnnouncementItem["priority"])}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="General">General</option>
              <option value="Important">Important</option>
              <option value="Urgent">Urgent (Auto-Pinned)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
          <input
            type="text"
            defaultValue={deptVal}
            onChange={(e) => (deptVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Announcement Description *</label>
          <textarea
            required
            rows={4}
            placeholder="Write full circular content with instructions, eligibility, and deadlines..."
            onChange={(e) => (contentVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Attachment File Name (Optional)</label>
          <input
            type="text"
            placeholder="e.g. Official_Circular_Oct2026.pdf"
            onChange={(e) => (attachVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeModal}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-500/20"
          >
            Publish Circular
          </button>
        </div>
      </form>
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <section
        className={`relative overflow-hidden rounded-[2rem] border p-6 md:p-8 transition-all ${
          isNatureDark
            ? "border-slate-800 bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white"
            : "border-[#BFDBFE] bg-gradient-to-br from-[#EEF4FF] via-white to-[#DBEAFE]/40 text-[#172554]"
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full px-3 py-1 text-xs font-black uppercase tracking-wider ${
                  isNatureDark
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "bg-blue-100 text-blue-700 border border-blue-200"
                }`}
              >
                Campus Bulletin & Official Notices
              </span>
              <span className={`text-xs ${isNatureDark ? "text-slate-400" : "text-slate-500"}`}>
                Real-Time Institutional Dispatch
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black">University Announcements</h2>
            <p className={`text-xs md:text-sm max-w-2xl ${isNatureDark ? "text-slate-400" : "text-slate-600"}`}>
              Stay updated with authoritative notices from academic deans, the registrar, placement heads, and event coordinators.
            </p>
          </div>

          {isAdminOrFaculty && (
            <button
              onClick={handleOpenCreateModal}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all shadow-lg ${
                isNatureDark
                  ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-cyan-500/20"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/25"
              }`}
            >
              <Plus size={16} /> Post Announcement
            </button>
          )}
        </div>
      </section>

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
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
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="absolute left-3 top-2.5 w-4 h-4 opacity-50" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search circulars, topics, depts..."
              className={`w-full rounded-xl pl-9 pr-4 py-2 text-xs border outline-none transition-all ${
                isNatureDark
                  ? "bg-[#0B1120] border-slate-700 text-slate-100 placeholder-slate-500 focus:border-cyan-400"
                  : "bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500"
              }`}
            />
          </div>
        </div>

        {/* Announcements List */}
        <div className="space-y-3">
          {filtered.map((item) => {
            const isUrgent = item.priority === "Urgent";
            const isImportant = item.priority === "Important";

            return (
              <div
                key={item.id}
                className={`p-5 rounded-3xl border transition-all ${
                  item.isPinned
                    ? isNatureDark
                      ? "border-cyan-500/40 bg-slate-900/90 shadow-md shadow-cyan-500/5"
                      : "border-blue-300 bg-blue-50/50 shadow-sm"
                    : isNatureDark
                    ? "border-slate-800 bg-slate-900/50 hover:bg-slate-900/70"
                    : "border-slate-200 bg-white hover:border-blue-200"
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.isPinned && (
                        <span className="flex items-center gap-1 text-[10px] font-black uppercase text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                          <Pin size={11} /> Pinned
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isUrgent
                            ? "bg-red-500/20 text-red-400 border border-red-500/30"
                            : isImportant
                            ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                            : isNatureDark
                            ? "bg-cyan-500/15 text-cyan-300"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {item.priority}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          isNatureDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.category}
                      </span>
                      <span className={`text-[11px] ${isNatureDark ? "text-slate-400" : "text-slate-400"}`}>
                        &bull; {item.date} &bull; {item.department}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-snug">{item.title}</h3>
                    <p className={`text-xs line-clamp-2 ${isNatureDark ? "text-[#A7C4B5]" : "text-slate-600"}`}>
                      {item.content}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] pt-1 opacity-75">
                      <span>Authority: <strong>{item.author}</strong> ({item.authorRole})</span>
                      {item.attachmentName && (
                        <span className="flex items-center gap-1 text-cyan-500 font-semibold">
                          <FileText size={12} /> {item.attachmentName}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                    <button
                      onClick={() => handleOpenDetailModal(item)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                        isNatureDark
                          ? "border-[rgba(45,212,191,0.25)] hover:bg-[#2DD4BF]/20 text-[#2DD4BF]"
                          : "border-blue-200 hover:bg-blue-50 text-blue-600"
                      }`}
                    >
                      <Eye size={13} /> View Notice
                    </button>

                    {item.attachmentName && (
                      <button
                        onClick={() => notify(`Downloaded ${item.attachmentName}`)}
                        className={`p-1.5 rounded-xl border transition-all ${
                          isNatureDark
                            ? "border-slate-700 hover:bg-slate-800 text-slate-300"
                            : "border-slate-200 hover:bg-slate-100 text-slate-600"
                        }`}
                        title="Download Attachment"
                      >
                        <Download size={14} />
                      </button>
                    )}

                    {isAdminOrFaculty && (
                      <>
                        <button
                          onClick={() => handleTogglePin(item.id)}
                          className={`p-1.5 rounded-xl border transition-all ${
                            item.isPinned
                              ? "border-amber-500/40 text-amber-400 bg-amber-500/10"
                              : "border-slate-700 hover:bg-slate-800 text-slate-400"
                          }`}
                          title={item.isPinned ? "Unpin notice" : "Pin notice to top"}
                        >
                          <Pin size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id, item.title)}
                          className="p-1.5 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all"
                          title="Delete notice"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm opacity-60">
              No circulars found matching the filter criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
