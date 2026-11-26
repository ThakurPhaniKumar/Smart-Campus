import { useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Users,
  Trash2,
  Download,
  Clock,
  MapPin,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";

export interface CourseItem {
  id: string;
  code: string;
  name: string;
  dept: string;
  credits: number;
  semester: number;
  facultyName: string;
  facultyEmail: string;
  venue: string;
  schedule: string;
  enrolledStudents: number;
  maxCapacity: number;
  syllabusProgress: number;
  status: "Active" | "Upcoming" | "Archived";
  units: { unit: string; title: string; completed: boolean }[];
}

const DEFAULT_COURSES: CourseItem[] = [
  {
    id: "CRS-1",
    code: "CS601",
    name: "Distributed & Cloud Computing",
    dept: "Computer Science",
    credits: 4,
    semester: 6,
    facultyName: "Dr. Arvind Swaminathan",
    facultyEmail: "arvind.s@smartcampus.edu",
    venue: "Block 4 · LH-201",
    schedule: "Mon, Wed, Fri · 09:00 AM - 10:00 AM",
    enrolledStudents: 40,
    maxCapacity: 45,
    syllabusProgress: 80,
    status: "Active",
    units: [
      { unit: "Unit I", title: "Distributed System Models & RPC", completed: true },
      { unit: "Unit II", title: "Consensus, Paxos & Raft Protocols", completed: true },
      { unit: "Unit III", title: "Cloud Virtualization & Containers", completed: true },
      { unit: "Unit IV", title: "MapReduce & Distributed Key-Value Stores", completed: true },
      { unit: "Unit V", title: "Fault Tolerance & Byzantine Generals", completed: false },
    ],
  },
  {
    id: "CRS-2",
    code: "CS602",
    name: "Transformer Neural Networks & LLMs",
    dept: "Computer Science",
    credits: 4,
    semester: 6,
    facultyName: "Prof. Meenakshi Sundaram",
    facultyEmail: "meenakshi.s@smartcampus.edu",
    venue: "Block 4 · LH-201",
    schedule: "Tue, Thu · 10:00 AM - 11:30 AM",
    enrolledStudents: 42,
    maxCapacity: 45,
    syllabusProgress: 75,
    status: "Active",
    units: [
      { unit: "Unit I", title: "Attention Mechanisms & Positional Encoding", completed: true },
      { unit: "Unit II", title: "Transformer Encoder-Decoder Architectures", completed: true },
      { unit: "Unit III", title: "Pretraining LLMs & Tokenization (BPE/WordPiece)", completed: true },
      { unit: "Unit IV", title: "LoRA, PEFT & Reinforcement Learning from Human Feedback", completed: false },
      { unit: "Unit V", title: "Inference Acceleration & Quantization", completed: false },
    ],
  },
  {
    id: "CRS-3",
    code: "CS603",
    name: "High-Performance Computing (SIMD & CUDA)",
    dept: "Computer Science",
    credits: 3,
    semester: 6,
    facultyName: "Dr. Mahesh Natarajan",
    facultyEmail: "mahesh.n@smartcampus.edu",
    venue: "Systems Lab 2",
    schedule: "Mon, Wed · 11:15 AM - 12:45 PM",
    enrolledStudents: 38,
    maxCapacity: 40,
    syllabusProgress: 65,
    status: "Active",
    units: [
      { unit: "Unit I", title: "Multi-core Parallelism & Cache Coherence", completed: true },
      { unit: "Unit II", title: "SIMD Vectorization with AVX-512", completed: true },
      { unit: "Unit III", title: "CUDA Kernel Programming & Thread Hierarchy", completed: true },
      { unit: "Unit IV", title: "GPU Memory Coalescing & Shared Memory", completed: false },
      { unit: "Unit V", title: "MPI Distributed Cluster Computing", completed: false },
    ],
  },
  {
    id: "CRS-4",
    code: "CS604",
    name: "Compiler Design & Code Generation",
    dept: "Computer Science",
    credits: 3,
    semester: 6,
    facultyName: "Dr. Shailaja Kulkarni",
    facultyEmail: "shailaja.k@smartcampus.edu",
    venue: "Block 4 · LH-202",
    schedule: "Tue, Thu · 02:00 PM - 03:30 PM",
    enrolledStudents: 38,
    maxCapacity: 45,
    syllabusProgress: 70,
    status: "Active",
    units: [
      { unit: "Unit I", title: "Lexical Analysis & LL/LR Parsing", completed: true },
      { unit: "Unit II", title: "Syntax Directed Translation & Type Checking", completed: true },
      { unit: "Unit III", title: "Intermediate Representation (Three-Address Code)", completed: true },
      { unit: "Unit IV", title: "Control Flow Graphs & SSA Form", completed: false },
      { unit: "Unit V", title: "Register Allocation & Machine Code Optimization", completed: false },
    ],
  },
  {
    id: "CRS-5",
    code: "CS605L",
    name: "DevOps & Cloud Clusters Laboratory",
    dept: "Computer Science",
    credits: 2,
    semester: 6,
    facultyName: "Prof. Vikram Das",
    facultyEmail: "vikram.d@smartcampus.edu",
    venue: "Systems Lab 3",
    schedule: "Friday · 11:15 AM - 01:15 PM",
    enrolledStudents: 36,
    maxCapacity: 36,
    syllabusProgress: 85,
    status: "Active",
    units: [
      { unit: "Unit I", title: "Docker Containerization & Multi-stage Builds", completed: true },
      { unit: "Unit II", title: "Kubernetes Pods, Services & Ingress Controllers", completed: true },
      { unit: "Unit III", title: "CI/CD Pipelines with GitHub Actions & ArgoCD", completed: true },
      { unit: "Unit IV", title: "Prometheus Monitoring & Grafana Dashboards", completed: true },
      { unit: "Unit V", title: "Terraform Infrastructure as Code", completed: false },
    ],
  },
];

export function CoursesView() {
  const { isNatureDark } = useTheme();
  const { profile } = useAuth();
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();

  const isAdmin = profile?.role === "admin";

  const [courses, setCourses] = useState<CourseItem[]>(DEFAULT_COURSES);
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  const departments = ["All", "Computer Science", "Electronics", "Mechanical", "Management"];

  const filtered = courses.filter((c) => {
    const matchesDept = selectedDept === "All" || c.dept === selectedDept;
    const matchesSearch =
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.facultyName.toLowerCase().includes(search.toLowerCase());
    return matchesDept && matchesSearch;
  });

  const handleDelete = (id: string, name: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    notify(`Course "${name}" archived.`);
  };

  const handleOpenAddCourseModal = () => {
    let codeVal = "";
    let nameVal = "";
    let deptVal = "Computer Science";
    let creditsVal = 4;
    let semVal = 6;
    let facultyVal = "";
    let emailVal = "";
    let venueVal = "Block 4 · LH-201";

    openModal(
      "Add Academic Course / Elective",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!codeVal.trim() || !nameVal.trim() || !facultyVal.trim()) {
            notify("Please fill in course code, name, and faculty coordinator.");
            return;
          }

          const newCourse: CourseItem = {
            id: `CRS-${Date.now().toString().slice(-4)}`,
            code: codeVal.toUpperCase(),
            name: nameVal,
            dept: deptVal,
            credits: Number(creditsVal),
            semester: Number(semVal),
            facultyName: facultyVal,
            facultyEmail: emailVal || `${facultyVal.toLowerCase().replace(/[^a-z]/g, "")}@smartcampus.edu`,
            venue: venueVal,
            schedule: "Mon, Wed, Fri · 10:00 AM",
            enrolledStudents: 0,
            maxCapacity: 45,
            syllabusProgress: 0,
            status: "Active",
            units: [
              { unit: "Unit I", title: "Foundations & Overview", completed: false },
              { unit: "Unit II", title: "Core Architecture & Principles", completed: false },
              { unit: "Unit III", title: "Design Patterns & Implementations", completed: false },
              { unit: "Unit IV", title: "Advanced Topics & Optimizations", completed: false },
              { unit: "Unit V", title: "Case Studies & Applications", completed: false },
            ],
          };

          setCourses((prev) => [...prev, newCourse]);
          closeModal();
          notify(`Course ${newCourse.code}: ${newCourse.name} added to curriculum!`);
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Course Code *</label>
            <input
              type="text"
              required
              placeholder="e.g. CS606"
              onChange={(e) => (codeVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500 uppercase font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Department</label>
            <select
              defaultValue="Computer Science"
              onChange={(e) => (deptVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Electronics">Electronics</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Management">Management</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Course Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Quantum Computing & Quantum Information"
            onChange={(e) => (nameVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Academic Credits</label>
            <input
              type="number"
              defaultValue={4}
              min={1}
              max={6}
              onChange={(e) => (creditsVal = Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Semester</label>
            <input
              type="number"
              defaultValue={6}
              min={1}
              max={8}
              onChange={(e) => (semVal = Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Faculty Coordinator *</label>
          <input
            type="text"
            required
            placeholder="e.g. Dr. Ramesh Gupta"
            onChange={(e) => {
              facultyVal = e.target.value;
              emailVal = `${facultyVal.toLowerCase().replace(/[^a-z]/g, "")}@smartcampus.edu`;
            }}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Classroom / Lab Venue</label>
          <input
            type="text"
            defaultValue="Block 4 · LH-201"
            onChange={(e) => (venueVal = e.target.value)}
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
            Create Course
          </button>
        </div>
      </form>
    );
  };

  const handleOpenSyllabusModal = (c: CourseItem) => {
    openModal(
      `${c.code}: ${c.name} — Detailed Syllabus`,
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-800/60 rounded-xl border border-slate-700">
          <div>
            <span className="text-xs text-slate-400">Coordinator:</span>{" "}
            <strong className="text-slate-200">{c.facultyName}</strong>
            <p className="text-[11px] text-cyan-400">{c.facultyEmail}</p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Classroom:</span>{" "}
            <strong className="text-slate-200">{c.venue}</strong>
            <p className="text-[11px] text-emerald-400 font-semibold">{c.credits} Credits &bull; Sem {c.semester}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Unit-Wise Topic Coverage (Units I - V)</h4>
          {c.units.map((u, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                u.completed
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                  : "bg-slate-800/40 border-slate-700 text-slate-300"
              }`}
            >
              <div>
                <span className="text-xs font-bold font-mono">{u.unit}:</span>{" "}
                <span className="text-xs font-medium">{u.title}</span>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  u.completed ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-700 text-slate-400"
                }`}
              >
                {u.completed ? "Covered" : "Scheduled"}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={() => {
              notify(`Downloaded authorized syllabus for ${c.code}`);
              closeModal();
            }}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Download size={14} /> Download Syllabus PDF
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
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
                {isAdmin ? "Curriculum & Course Administration" : "Semester 06 · 20 Total Credits"}
              </span>
              <span className={`text-xs ${isNatureDark ? "text-slate-400" : "text-slate-500"}`}>
                B.Tech Computer Science & Engineering
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black">
              {isAdmin ? "Course Directory & Academic Programs" : "Course Information & Enrolled Curriculum"}
            </h2>
            <p className={`text-xs md:text-sm max-w-2xl ${isNatureDark ? "text-slate-400" : "text-slate-600"}`}>
              {isAdmin
                ? "Manage course codes, faculty mappings, semester capacity limits, and course learning outcomes."
                : "Access registered subjects, lecture schedules, course coordinators, and unit syllabus completion progress."}
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={handleOpenAddCourseModal}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all shadow-lg ${
                isNatureDark
                  ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-cyan-500/20"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/25"
              }`}
            >
              <Plus size={16} /> Add Course
            </button>
          )}
        </div>
      </section>

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {departments.map((dept) => {
              const isSelected = selectedDept === dept;
              return (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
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
                  {dept}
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
              placeholder="Search by code, title, faculty..."
              className={`w-full rounded-xl pl-9 pr-4 py-2 text-xs border outline-none transition-all ${
                isNatureDark
                  ? "bg-[#0B1120] border-slate-700 text-slate-100 placeholder-slate-500 focus:border-cyan-400"
                  : "bg-white border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-500"
              }`}
            />
          </div>
        </div>

        {/* Courses Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((course) => (
            <div
              key={course.id}
              className={`p-5 rounded-3xl border flex flex-col justify-between gap-4 transition-all ${
                isNatureDark
                  ? "border-slate-800 bg-slate-900/60 hover:border-cyan-500/50 hover:bg-slate-900/90"
                  : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-md"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-black font-mono px-2.5 py-1 rounded-lg ${
                        isNatureDark
                          ? "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30"
                          : "bg-blue-100 text-blue-700 border border-blue-200"
                      }`}
                    >
                      {course.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isNatureDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {course.credits} Credits
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleDelete(course.id, course.name)}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                        title="Archive course"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold leading-snug">{course.name}</h3>
                  <p className={`text-xs mt-1 ${isNatureDark ? "text-[#A7C4B5]" : "text-slate-500"}`}>
                    Faculty: <strong className="text-current">{course.facultyName}</strong>
                  </p>
                </div>

                <div className="space-y-1.5 text-xs opacity-80 pt-1">
                  <div className="flex items-center gap-2">
                    <MapPin size={13} className="text-cyan-400 shrink-0" />
                    <span>{course.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={13} className="text-emerald-400 shrink-0" />
                    <span className="line-clamp-1">{course.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={13} className="text-purple-400 shrink-0" />
                    <span>{course.enrolledStudents} / {course.maxCapacity} Enrolled</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1 pt-2 border-t border-slate-700/20">
                  <div className="flex justify-between text-[11px]">
                    <span className="opacity-70">Syllabus Completion</span>
                    <strong className="font-mono text-cyan-400">{course.syllabusProgress}%</strong>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-700/40 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full"
                      style={{ width: `${course.syllabusProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-700/20 flex items-center justify-between gap-2">
                <button
                  onClick={() => handleOpenSyllabusModal(course)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    isNatureDark
                      ? "bg-[#2DD4BF]/20 text-[#2DD4BF] hover:bg-[#2DD4BF]/30 border border-[#2DD4BF]/30"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                  }`}
                >
                  <BookOpen size={13} /> View Syllabus
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
