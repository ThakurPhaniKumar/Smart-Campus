import { useState } from "react";
import {
  GraduationCap,
  Briefcase,
  Shield,
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  CheckCircle2,
  Mail,
  ShieldCheck,
  Sparkles,
  BarChart3,
  ArrowRight,
  KeyRound,
} from "lucide-react";
import { useAuth, DEMO_ACCOUNTS } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { supabaseConfigured } from "@/lib/supabase";
import type { Role } from "@/types";

type AuthView = "login" | "register-student" | "register-faculty" | "forgot";

export function AuthScreen() {
  const { signIn, signInAsDemo, signUp, resetPassword } = useAuth();
  const { isNatureDark, theme } = useTheme();
  const { notify } = useToast();
  const [view, setView] = useState<AuthView>("login");
  const [role, setRole] = useState<Role>("student");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register fields
  const [regName, setRegName] = useState("");
  const [regId, setRegId] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regDept, setRegDept] = useState("Computer Science & Engineering");
  const [regBatch, setRegBatch] = useState("2023 - 2027");
  const [regDesignation, setRegDesignation] = useState("Associate Professor");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirm, setRegConfirm] = useState("");

  // Forgot password
  const [forgotEmail, setForgotEmail] = useState("");

  const switchView = (v: AuthView) => {
    setError("");
    setSuccess("");
    setView(v);
  };

  const handleQuickDemoLogin = (selectedRole: Role) => {
    signInAsDemo(selectedRole);
    const demo = DEMO_ACCOUNTS.find((d) => d.role === selectedRole);
    notify(`Logged in as ${demo?.name} (${demo?.badge})`);
  };

  const fillDemoCredentials = (selectedRole: Role) => {
    setRole(selectedRole);
    const demo = DEMO_ACCOUNTS.find((d) => d.role === selectedRole);
    if (demo) {
      setLoginEmail(demo.email);
      setLoginPassword("demo1234");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!loginEmail.trim()) {
      setError("Please enter your institutional email.");
      return;
    }
    if (!loginPassword) {
      setError("Please enter your password.");
      return;
    }
    setLoading(true);
    const { error: err } = await signIn(loginEmail.trim(), loginPassword, role);
    setLoading(false);
    if (err) {
      setError(err);
    } else {
      notify("Welcome to Smart Campus ERP!");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!regName.trim()) { setError("Full name is required."); return; }
    if (!regId.trim()) { setError("ID / Roll number is required."); return; }
    if (!regEmail.trim()) { setError("Institutional email is required."); return; }
    if (regPassword.length < 6) { setError("Password must be at least 6 characters."); return; }
    if (regPassword !== regConfirm) { setError("Passwords do not match."); return; }

    setLoading(true);
    const extraData: Record<string, unknown> =
      role === "student"
        ? {
            program: `B.Tech ${regDept.split(" ")[0]}`,
            batch: regBatch,
            semester: "1st Semester",
            section: "Section A",
            emergencyContact: "+91 98480 00000",
            bloodGroup: "B+",
            address: "Campus Hostel Block B",
            cgpa: 0,
            totalCredits: "0 / 160",
            skills: ["Programming Fundamentals", "Problem Solving"],
            semesters: [],
            subjectAttendance: [],
          }
        : {
            designation: regDesignation,
            handledSubjects: [],
            cabin: "Block C, Faculty Wing",
            officeHours: "10:00 AM - 12:00 PM",
            specialization: "Computer Science",
            qualification: "Ph.D. / M.Tech",
            experience: "5+ Years",
            totalMentees: 0,
            facultyAttendance: [],
            monthlyRate: 100,
            casualLeave: 12,
            odDays: 10,
            mentees: [],
            studentDirectory: [],
          };

    const { error: err } = await signUp(
      regEmail.trim(),
      regPassword,
      role,
      regName.trim(),
      regId.trim(),
      regDept,
      extraData
    );
    setLoading(false);
    if (err) {
      setError(err);
    } else {
      notify("Account created! Logged into Smart Campus ERP.");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) { setError("Please enter your email."); return; }
    setLoading(true);
    const { error: err } = await resetPassword(forgotEmail.trim());
    setLoading(false);
    if (err) {
      setError(err);
    } else {
      setSuccess("Official password reset link has been dispatched to your email address via Supabase Auth.");
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto relative transition-colors duration-300 ${
        isNatureDark
          ? "bg-[#0B1220] text-[#F1F5F9]"
          : "bg-[#0B1220] text-[#F1F5F9]"
      }`}
    >
      <div className="relative z-10 min-h-screen grid lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left Hero & Feature Showcase */}
        <section
          className={`hidden lg:flex flex-col justify-between p-10 xl:p-14 border-r transition-all duration-300 ${
            isNatureDark
              ? "border-[#29394F] bg-[#101A2B]/95 backdrop-blur-md"
              : "border-[#29394F] bg-[#101A2B]/95 backdrop-blur-md"
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-white shadow-xl text-lg bg-gradient-to-tr from-emerald-600 via-teal-600 to-emerald-500 shadow-emerald-500/25">
                SC
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-[#F1F5F9]">
                  Smart Campus ERP
                </h1>
                <p className="text-xs text-[#A7B4C5]">
                  Integrated Academic, Mentorship & Placements Portal
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <ThemeSwitcher compact={true} />
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="hidden xl:inline">{supabaseConfigured ? "Cloud Active" : "Demo Ready"}</span>
              </div>
            </div>
          </div>

          <div className="max-w-xl space-y-6 my-auto py-8">
            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40">
              <img
                src="/student-hero.jpeg"
                alt="Students walking on university campus"
                className="h-72 w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
            </div>

            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold text-emerald-300">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Multi-Role Secure Portal
              </div>
              <h2 className="text-4xl xl:text-5xl font-black leading-tight text-[#F1F5F9]">
                Next-Gen University ERP & Mentorship System
              </h2>
              <p className="text-sm leading-relaxed text-[#A7B4C5]">
                Real-time daily attendance tracking, automated deficit alerts (&lt;75%), course syllabus (Units I-V), faculty assignment evaluations, 1-on-1 counseling, and placement drives.
              </p>
            </div>

            {/* Quick 1-Click Role Switcher */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-bold tracking-wider uppercase flex items-center gap-2 text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" /> Instant 1-Click Demo Login:
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleQuickDemoLogin(demo.role)}
                    className="p-3 rounded-2xl border border-[#29394F] bg-[#172438] hover:bg-[#1C2B40] hover:border-emerald-500/40 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold font-mono uppercase text-emerald-400">{demo.role}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#8291A5] group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                    </div>
                    <div className="text-xs font-bold mt-1 truncate text-[#F1F5F9]">{demo.name}</div>
                    <div className="text-[10px] truncate mt-0.5 text-[#8291A5]">{demo.id}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-xl">
            <div className="rounded-2xl border border-[#29394F] bg-[#172438] p-3.5">
              <Sparkles className="h-4 w-4 text-emerald-400 mb-2" />
              <p className="text-xs font-bold text-[#F1F5F9]">Attendance</p>
              <p className="text-[10px] text-[#8291A5]">75% Deficit alerts</p>
            </div>
            <div className="rounded-2xl border border-[#29394F] bg-[#172438] p-3.5">
              <BarChart3 className="h-4 w-4 text-emerald-500 mb-2" />
              <p className="text-xs font-bold text-[#F1F5F9]">Academics</p>
              <p className="text-[10px] text-[#8291A5]">Units I-V & Notes</p>
            </div>
            <div className="rounded-2xl border border-[#29394F] bg-[#172438] p-3.5">
              <GraduationCap className="h-4 w-4 text-emerald-400 mb-2" />
              <p className="text-xs font-bold text-[#F1F5F9]">Placements</p>
              <p className="text-[10px] text-[#8291A5]">ATS Resume Scanner</p>
            </div>
          </div>
        </section>

        {/* Right Form Container */}
        <main className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-10">
          <div className="w-full max-w-lg bg-[#172438] border border-[#29394F] p-6 sm:p-8 rounded-3xl shadow-2xl relative my-6">
            {/* Mobile Header with Theme Switcher */}
            <div className="lg:hidden flex items-center justify-between mb-6 gap-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white shadow-md text-sm bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-500 shadow-emerald-500/20">
                  SC
                </div>
                <div>
                  <h2 className="text-base font-black tracking-tight text-[#F1F5F9]">
                    Smart Campus
                  </h2>
                  <p className="text-[10px] text-[#A7B4C5]">
                    Academic ERP
                  </p>
                </div>
              </div>

              <ThemeSwitcher compact={true} />
            </div>

            {/* Desktop Form Title */}
            <div className="hidden lg:block mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-emerald-400">
                Authentication Portal
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#F1F5F9]">
                Sign In to Your Workspace
              </h2>
              <p className="mt-1 text-xs text-[#A7B4C5]">
                Choose your role or click instant demo below to enter directly.
              </p>
            </div>

            {/* Mobile / Compact Quick Demo Buttons */}
            <div className="mb-5 p-3 rounded-2xl bg-[#1C2B40] border border-[#29394F] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#A7B4C5]">
                <span className="flex items-center gap-1.5 text-emerald-300">
                  <KeyRound className="w-3.5 h-3.5" /> 1-Click Instant Demo Login:
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Instant Access
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin("student")}
                  className="py-2 px-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all text-center"
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin("faculty")}
                  className="py-2 px-2.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-teal-300 text-xs font-bold transition-all text-center"
                >
                  👨‍🏫 Faculty
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemoLogin("admin")}
                  className="py-2 px-2.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 text-xs font-bold transition-all text-center"
                >
                  🛡️ Admin
                </button>
              </div>
            </div>

            {/* Alerts */}
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* ── LOGIN FORM ── */}
            {view === "login" && (
              <form onSubmit={handleLogin} className="space-y-4">
                {/* 3-Way Role Selector */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#A7B4C5]">Portal Role</label>
                    <button
                      type="button"
                      onClick={() => fillDemoCredentials(role)}
                      className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 font-mono"
                    >
                      Fill demo email
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => { setRole("student"); fillDemoCredentials("student"); }}
                      className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                        role === "student"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-lg shadow-emerald-950/40"
                          : "bg-[#1C2B40] text-[#A7B4C5] border border-[#29394F] hover:border-emerald-500/30"
                      }`}
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>Student</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setRole("faculty"); fillDemoCredentials("faculty"); }}
                      className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                        role === "faculty"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-lg shadow-emerald-950/40"
                          : "bg-[#1C2B40] text-[#A7B4C5] border border-[#29394F] hover:border-emerald-500/30"
                      }`}
                    >
                      <Briefcase className="w-4 h-4" />
                      <span>Faculty</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setRole("admin"); fillDemoCredentials("admin"); }}
                      className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                        role === "admin"
                          ? "bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-lg shadow-purple-950/40"
                          : "bg-[#1C2B40] text-[#A7B4C5] border border-[#29394F] hover:border-purple-500/30"
                      }`}
                    >
                      <Shield className="w-4 h-4" />
                      <span>Admin</span>
                    </button>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="text-xs font-semibold text-[#A7B4C5] block mb-1.5">
                    {role === "student" ? "Student Email" : role === "admin" ? "Admin Email" : "Faculty Email"}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8291A5] absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      placeholder={
                        role === "student"
                          ? "student@smartcampus.edu"
                          : role === "admin"
                          ? "admin@smartcampus.edu"
                          : "faculty@smartcampus.edu"
                      }
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-4 py-2.5 pl-10 text-xs text-[#F1F5F9] placeholder-[#8291A5] outline-none focus:border-emerald-500 transition-all"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-semibold text-[#A7B4C5]">Password</label>
                    <button
                      type="button"
                      onClick={() => switchView("forgot")}
                      className="text-[11px] text-emerald-400 hover:underline"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8291A5] absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password (e.g. demo1234)"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-4 py-2.5 pl-10 pr-10 text-xs text-[#F1F5F9] placeholder-[#8291A5] outline-none focus:border-emerald-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-[#8291A5] hover:text-[#F1F5F9]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-xl shadow-emerald-600/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{loading ? "Authenticating..." : `Sign In as ${role.toUpperCase()}`}</span>
                </button>

                <div className="text-center pt-3 border-t border-[#29394F]">
                  <span className="text-xs text-[#A7B4C5] block mb-2">Create a new institutional profile:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => { setRole("student"); switchView("register-student"); }}
                      className="py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all"
                    >
                      Register Student
                    </button>
                    <button
                      type="button"
                      onClick={() => { setRole("faculty"); switchView("register-faculty"); }}
                      className="py-2 px-3 rounded-xl bg-[#1C2B40] hover:bg-[#26364B] text-[#F1F5F9] border border-[#29394F] text-xs font-semibold transition-all"
                    >
                      Register Faculty
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* ── REGISTER STUDENT ── */}
            {view === "register-student" && (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#29394F] pb-2">
                  <h3 className="text-sm font-bold text-emerald-400 flex items-center space-x-2">
                    <GraduationCap className="w-4 h-4" />
                    <span>Student Registration</span>
                  </h3>
                  <button type="button" onClick={() => switchView("login")} className="text-xs text-[#A7B4C5] hover:text-[#F1F5F9]">
                    ← Back to Sign In
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Full Name</label>
                    <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="e.g. Alex Morgan" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Roll / Hall Ticket</label>
                    <input type="text" required value={regId} onChange={(e) => setRegId(e.target.value)} placeholder="e.g. 2303A51526" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Department</label>
                    <select value={regDept} onChange={(e) => setRegDept(e.target.value)} className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9]">
                      <option>Computer Science & Engineering</option>
                      <option>Electronics & Communication</option>
                      <option>Information Technology</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Academic Batch</label>
                    <select value={regBatch} onChange={(e) => setRegBatch(e.target.value)} className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9]">
                      <option value="2023 - 2027">2023 - 2027 (3rd Year)</option>
                      <option value="2022 - 2026">2022 - 2026 (Final Year)</option>
                      <option value="2024 - 2028">2024 - 2028 (2nd Year)</option>
                      <option value="2025 - 2029">2025 - 2029 (1st Year)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Institutional Email</label>
                  <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="student@smartcampus.edu" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Password</label>
                    <input type="password" required value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Min. 6 chars" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Confirm Password</label>
                    <input type="password" required value={regConfirm} onChange={(e) => setRegConfirm(e.target.value)} placeholder="Repeat password" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50">
                  {loading ? "Creating Account..." : "Create & Enter Student Portal"}
                </button>
              </form>
            )}

            {/* ── REGISTER FACULTY ── */}
            {view === "register-faculty" && (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="flex items-center justify-between border-b border-[#29394F] pb-2">
                  <h3 className="text-sm font-bold text-teal-400 flex items-center space-x-2">
                    <Briefcase className="w-4 h-4" />
                    <span>Faculty Registration</span>
                  </h3>
                  <button type="button" onClick={() => switchView("login")} className="text-xs text-[#A7B4C5] hover:text-[#F1F5F9]">
                    ← Back to Sign In
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Full Name (with Title)</label>
                    <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Dr. Full Name" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Employee ID</label>
                    <input type="text" required value={regId} onChange={(e) => setRegId(e.target.value)} placeholder="FAC-CSE-108" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Department</label>
                    <select value={regDept} onChange={(e) => setRegDept(e.target.value)} className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9]">
                      <option>Computer Science & Engineering</option>
                      <option>Electronics & Communication</option>
                      <option>Information Technology</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Designation</label>
                    <select value={regDesignation} onChange={(e) => setRegDesignation(e.target.value)} className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9]">
                      <option>Associate Professor & HOD</option>
                      <option>Associate Professor</option>
                      <option>Assistant Professor</option>
                      <option>Professor</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Faculty Email</label>
                  <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="faculty@smartcampus.edu" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Password</label>
                    <input type="password" required value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Min. 6 chars" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#A7B4C5] block mb-1">Confirm Password</label>
                    <input type="password" required value={regConfirm} onChange={(e) => setRegConfirm(e.target.value)} placeholder="Repeat password" className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-3 py-2 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500" />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50">
                  {loading ? "Creating Account..." : "Create & Enter Faculty Portal"}
                </button>
              </form>
            )}

            {/* ── FORGOT PASSWORD ── */}
            {view === "forgot" && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#29394F] pb-2">
                  <h3 className="text-sm font-bold text-emerald-400 flex items-center space-x-2">
                    <Mail className="w-4 h-4 text-emerald-400" />
                    <span>Reset Your Password</span>
                  </h3>
                  <button type="button" onClick={() => switchView("login")} className="text-xs text-[#A7B4C5] hover:text-[#F1F5F9]">
                    ← Back to Sign In
                  </button>
                </div>
                <p className="text-xs text-[#A7B4C5]">
                  Enter your registered university email to receive password reset instructions.
                </p>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8291A5] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="your@smartcampus.edu"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full bg-[#1C2B40] border border-[#29394F] rounded-xl px-4 py-2.5 pl-10 text-xs text-[#F1F5F9] outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
