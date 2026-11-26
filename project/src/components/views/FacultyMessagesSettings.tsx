import { useState } from "react";
import { Send, Search, Plus, FileText, Settings, Check, Lock, User, Bell, Globe } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";
import { InteractiveAcademicCalendar } from "@/components/calendar/InteractiveAcademicCalendar";

interface MessageItem {
  sender: "self" | "other";
  text: string;
  time: string;
}

interface Conversation {
  id: number;
  name: string;
  role: string;
  lastMsg: string;
  time: string;
  unread: boolean;
  messages: MessageItem[];
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 1,
    name: "Dr. Ananya Rao",
    role: "Associate Professor, CSE",
    lastMsg: "Meeting scheduled for tomorrow 2 PM in my cabin. See you then!",
    time: "10:36 AM",
    unread: false,
    messages: [
      { sender: "other", text: "Hi! How are the students doing in your CS601 class?", time: "10:30 AM" },
      { sender: "self", text: "Good! Assignment submissions are going well. 45 out of 45 submitted.", time: "10:32 AM" },
      { sender: "other", text: "That's excellent. We should discuss the next continuous assessment module.", time: "10:33 AM" },
      { sender: "self", text: "Sure! Let's schedule a meeting tomorrow after classes.", time: "10:35 AM" },
      { sender: "other", text: "Meeting scheduled for tomorrow 2 PM in my cabin. See you then!", time: "10:36 AM" },
    ],
  },
  {
    id: 2,
    name: "HOD Office (Dr. Ramesh Gupta)",
    role: "Head of Department, CSE",
    lastMsg: "Your casual leave application for Aug 28-29 has been approved.",
    time: "Yesterday",
    unread: false,
    messages: [
      { sender: "other", text: "Dear Professor, please submit the Mid-Term 1 mark sheets by Friday.", time: "09:15 AM" },
      { sender: "self", text: "Yes sir, all 40 papers evaluated. Uploading marks now.", time: "09:40 AM" },
      { sender: "other", text: "Your casual leave application for Aug 28-29 has been approved.", time: "11:20 AM" },
    ],
  },
  {
    id: 3,
    name: "Student Group - CSE 6A (CS601)",
    role: "Class Section Representative",
    lastMsg: "Can we review Raft leader election lab tomorrow during tutorial?",
    time: "Oct 10",
    unread: true,
    messages: [
      { sender: "other", text: "Sir, some students had questions on Docker cluster port mapping.", time: "02:15 PM" },
      { sender: "self", text: "We will demo that in the first 20 minutes of tomorrow's lab.", time: "02:30 PM" },
      { sender: "other", text: "Can we review Raft leader election lab tomorrow during tutorial?", time: "04:10 PM" },
    ],
  },
  {
    id: 4,
    name: "Prof. Meenakshi Sundaram",
    role: "Professor, AI & ML",
    lastMsg: "Thanks for the distributed computing benchmarks. Super helpful!",
    time: "Oct 08",
    unread: false,
    messages: [
      { sender: "self", text: "Sharing the SIMD benchmark notebook for neural net speedups.", time: "11:00 AM" },
      { sender: "other", text: "Thanks for the distributed computing benchmarks. Super helpful!", time: "01:15 PM" },
    ],
  },
];

export function FacultyMessages() {
  const { notify } = useToast();
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState<number>(1);
  const [inputText, setInputText] = useState("");
  const [search, setSearch] = useState("");

  const activeConv = conversations.find((c) => c.id === activeId) || conversations[0];

  const filteredConvs = conversations.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMsg.toLowerCase().includes(search.toLowerCase())
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: MessageItem = {
      sender: "self",
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === activeId) {
          return {
            ...c,
            lastMsg: newMsg.text,
            time: newMsg.time,
            messages: [...c.messages, newMsg],
          };
        }
        return c;
      })
    );

    setInputText("");
    notify("Message dispatched!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Messages & Communication</h2>
        <p className="text-xs text-slate-400 mt-1">Direct communication with faculty colleagues, HOD office, and student groups</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversation List */}
        <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden flex flex-col h-[520px]">
          <div className="p-4 border-b border-slate-800 flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search messages..."
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
            {filteredConvs.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveId(conv.id)}
                  className={`w-full p-3.5 text-left transition-all flex flex-col gap-1 ${
                    isActive ? "bg-slate-800/60 border-l-4 border-cyan-400" : "hover:bg-slate-800/30"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${isActive ? "text-cyan-300" : "text-slate-200"}`}>
                      {conv.name}
                    </span>
                    <span className="text-[10px] text-slate-500">{conv.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{conv.lastMsg}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chat Window */}
        <div className="lg:col-span-2 glass-panel rounded-2xl border border-slate-800 flex flex-col h-[520px] overflow-hidden">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-100">{activeConv.name}</h3>
              <p className="text-[10px] text-cyan-400">{activeConv.role} &bull; Online</p>
            </div>
            <button
              onClick={() => notify(`Notification preferences active for ${activeConv.name}`)}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 space-y-3 overflow-y-auto">
            {activeConv.messages.map((m, idx) => (
              <ChatMessage key={idx} sender={m.sender} text={m.text} time={m.time} />
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type message..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-500 outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:from-cyan-400 transition-all font-bold text-xs flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ChatMessage({ sender, text, time }: { sender: string; text: string; time: string }) {
  return (
    <div className={`flex ${sender === "self" ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-md px-3.5 py-2 rounded-2xl ${
          sender === "self"
            ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white"
            : "bg-slate-800 border border-slate-700 text-slate-200"
        }`}
      >
        <p className="text-xs leading-relaxed">{text}</p>
        <p className={`text-[10px] mt-1 text-right ${sender === "self" ? "text-cyan-100/70" : "text-slate-400"}`}>
          {time}
        </p>
      </div>
    </div>
  );
}

export function FacultyCalendar() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-black text-white flex items-center space-x-2">
          <span>Faculty & Department Academic Calendar</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            2026–2027
          </span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Master academic schedule: teaching sessions, examination dates, council meetings, assignment milestones & holidays
        </p>
      </div>

      <InteractiveAcademicCalendar role="faculty" initialView="month" />
    </div>
  );
}

export function FacultyHelpSupport() {
  const { notify } = useToast();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Help & Support Desk</h2>
        <p className="text-xs text-slate-400 mt-1">Get immediate assistance with ERP modules and IT services</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Frequently Asked Questions</h3>
          <div className="space-y-2">
            {[
              { q: "How do I mark attendance?", a: "Go to Attendance > Mark Attendance, select your class (CSE-6A), and toggle Present/Absent/Late." },
              { q: "How to upload study materials?", a: "Navigate to Study Materials, choose subject and unit, then attach your lecture PDF or reference link." },
              { q: "How are internal assessment marks calculated?", a: "Marks are weighted according to continuous internal evaluation (Mid 1: 25M, Mid 2: 25M, Quiz: 10M, Assignment: 10M)." },
            ].map((item, i) => (
              <details key={i} className="group p-3 rounded-lg bg-slate-800/30 border border-slate-700/50 cursor-pointer">
                <summary className="flex items-center justify-between text-xs font-semibold text-slate-200">
                  {item.q}
                  <span className="text-slate-400 group-open:rotate-180 transition-transform">+</span>
                </summary>
                <p className="text-[11px] text-slate-400 mt-2 ml-1 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="text-sm font-bold text-slate-100 mb-4">Institutional IT Support Channels</h3>
          <div className="space-y-3">
            {[
              { icon: "📧", title: "Faculty IT Desk", desc: "it.helpdesk@smartcampus.edu" },
              { icon: "💬", title: "Campus Help Chat", desc: "Mon-Sat 8:30 AM - 6:00 PM" },
              { icon: "📞", title: "Emergency Campus Helpline", desc: "+91 040-23456789 (Ext. 204)" },
            ].map((ch, idx) => (
              <button
                key={idx}
                onClick={() => notify(`Connecting to ${ch.title}...`)}
                className="w-full p-3 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:bg-slate-800/60 text-left transition-all flex items-center gap-3"
              >
                <span className="text-xl">{ch.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-slate-200">{ch.title}</p>
                  <p className="text-[10px] text-slate-400">{ch.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FacultySettings() {
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();

  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    reminders: true,
    assignments: true,
  });

  const toggleNotif = (key: keyof typeof notifications) => {
    setNotifications((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      notify(`Preference updated!`);
      return updated;
    });
  };

  const handleEditProfile = () => {
    let nameVal = "Dr. Arvind Swaminathan";
    let emailVal = "arvind.s@smartcampus.edu";
    let phoneVal = "+91 94401 99999";

    openModal(
      "Update Faculty Account Details",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          closeModal();
          notify("Profile details updated successfully!");
        }}
        className="space-y-4 text-xs"
      >
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
          <input
            type="text"
            defaultValue={nameVal}
            onChange={(e) => (nameVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200"
          />
        </div>
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Email</label>
          <input
            type="email"
            defaultValue={emailVal}
            onChange={(e) => (emailVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200"
          />
        </div>
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Phone Number</label>
          <input
            type="text"
            defaultValue={phoneVal}
            onChange={(e) => (phoneVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 bg-cyan-600 text-white rounded-xl font-bold">
            Save
          </button>
        </div>
      </form>
    );
  };

  const handleChangePassword = () => {
    openModal(
      "Change Account Password",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          closeModal();
          notify("Account password changed successfully!");
        }}
        className="space-y-4 text-xs"
      >
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Current Password</label>
          <input type="password" required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200" />
        </div>
        <div>
          <label className="block text-slate-300 font-semibold mb-1">New Password</label>
          <input type="password" required className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 bg-cyan-600 text-white rounded-xl font-bold">
            Update Password
          </button>
        </div>
      </form>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Settings & Preferences</h2>
        <p className="text-xs text-slate-400 mt-1">Customize notification preferences and account security</p>
      </div>

      <div className="space-y-6">
        {/* Account Settings */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-100">Account Profile</h3>
            <button
              onClick={handleEditProfile}
              className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-lg text-xs font-semibold"
            >
              Edit Profile
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between p-2.5 bg-slate-800/30 rounded-lg border border-slate-700/50">
              <span className="text-slate-400">Full Name</span>
              <span className="font-semibold text-slate-200">Dr. Arvind Swaminathan</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-800/30 rounded-lg border border-slate-700/50">
              <span className="text-slate-400">Institutional Email</span>
              <span className="font-semibold text-slate-200">arvind.s@smartcampus.edu</span>
            </div>
            <div className="flex justify-between p-2.5 bg-slate-800/30 rounded-lg border border-slate-700/50">
              <span className="text-slate-400">Designation & Department</span>
              <span className="font-semibold text-slate-200">Associate Professor &bull; CSE</span>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-100 mb-2">Notification Preferences</h3>
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
              <span className="text-slate-200">Email Notifications</span>
              <button
                onClick={() => toggleNotif("email")}
                className={`w-10 h-6 rounded-full transition-colors p-0.5 ${notifications.email ? "bg-cyan-500" : "bg-slate-700"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.email ? "translate-x-4" : "translate-x-0"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
              <span className="text-slate-200">SMS Alerts for Urgent Notices</span>
              <button
                onClick={() => toggleNotif("sms")}
                className={`w-10 h-6 rounded-full transition-colors p-0.5 ${notifications.sms ? "bg-cyan-500" : "bg-slate-700"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.sms ? "translate-x-4" : "translate-x-0"}`} />
              </button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
              <span className="text-slate-200">Lecture Schedule Reminders</span>
              <button
                onClick={() => toggleNotif("reminders")}
                className={`w-10 h-6 rounded-full transition-colors p-0.5 ${notifications.reminders ? "bg-cyan-500" : "bg-slate-700"}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white transition-transform ${notifications.reminders ? "translate-x-4" : "translate-x-0"}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-slate-100 mb-2">Account Security</h3>
          <button
            onClick={handleChangePassword}
            className="w-full p-3 rounded-lg bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800 text-left text-xs font-semibold text-slate-200 transition-all flex items-center justify-between"
          >
            <span>Change Master Password</span>
            <Lock size={14} className="text-slate-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
