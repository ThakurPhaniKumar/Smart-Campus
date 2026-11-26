import { useState } from "react";
import { Plus, Edit2, Trash2, Users, BookOpen, Download, FileText, CheckCircle2 } from "lucide-react";
import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";
import { useTheme } from "@/context/ThemeContext";

interface FacultyCourse {
  id: number;
  code: string;
  name: string;
  students: number;
  credits: number;
  sem: number;
  status: string;
}

const INITIAL_COURSES: FacultyCourse[] = [
  { id: 1, code: "CS601", name: "Distributed & Cloud Computing", students: 40, credits: 4, sem: 6, status: "Active" },
  { id: 2, code: "CS602", name: "Transformer Neural Networks & LLMs", students: 42, credits: 4, sem: 6, status: "Active" },
  { id: 3, code: "CS603", name: "High-Performance Computing (SIMD)", students: 38, credits: 3, sem: 6, status: "Active" },
  { id: 4, code: "CS604", name: "Compiler Design & Vectorization", students: 38, credits: 3, sem: 6, status: "Active" },
  { id: 5, code: "CS605L", name: "DevOps & Cloud Clusters Lab", students: 36, credits: 2, sem: 6, status: "Active" },
];

export function FacultyCourses() {
  const { classes } = useData();
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();
  const { isNatureDark } = useTheme();

  const [courses, setCourses] = useState<FacultyCourse[]>(INITIAL_COURSES);
  const currentClass = classes.find((c) => c.id === "CLASS_CSE_A") || classes[0];

  const handleAddCourse = () => {
    let codeVal = "";
    let nameVal = "";
    let credVal = 4;
    let semVal = 6;

    openModal(
      "Add New Assigned Course / Elective",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!codeVal.trim() || !nameVal.trim()) {
            notify("Please enter course code and title.");
            return;
          }

          const newC: FacultyCourse = {
            id: Date.now(),
            code: codeVal.toUpperCase(),
            name: nameVal,
            students: 40,
            credits: Number(credVal),
            sem: Number(semVal),
            status: "Active",
          };

          setCourses((prev) => [...prev, newC]);
          closeModal();
          notify(`Course ${newC.code}: ${newC.name} added to your active curriculum!`);
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Course Code *</label>
            <input
              type="text"
              required
              placeholder="e.g. CS608"
              onChange={(e) => (codeVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 uppercase font-mono outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Credits</label>
            <input
              type="number"
              defaultValue={4}
              min={1}
              max={6}
              onChange={(e) => (credVal = Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Course Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. GPU Computing and Parallel Architectures"
            onChange={(e) => (nameVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Target Semester</label>
          <input
            type="number"
            defaultValue={6}
            onChange={(e) => (semVal = Number(e.target.value))}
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
            Add Course
          </button>
        </div>
      </form>
    );
  };

  const handleDeleteCourse = (id: number, name: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    notify(`Course "${name}" removed from faculty schedule.`);
  };

  const handleOpenSyllabus = (course: FacultyCourse) => {
    openModal(
      `${course.code} Curriculum & Syllabus Overview`,
      <div className="space-y-4">
        <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700 text-xs text-slate-300 flex justify-between items-center">
          <span>{course.name}</span>
          <span className="font-mono text-cyan-400 font-bold">{course.credits} Credits &bull; Sem {course.sem}</span>
        </div>
        <div className="space-y-2 text-xs">
          {[
            { unit: "Unit I", title: "Theoretical Foundations & Models", progress: "Covered (100%)" },
            { unit: "Unit II", title: "Core Protocols & Algorithms", progress: "Covered (100%)" },
            { unit: "Unit III", title: "System Implementation & Virtualization", progress: "In Progress (70%)" },
            { unit: "Unit IV", title: "Scalability & Distributed Clusters", progress: "Scheduled" },
            { unit: "Unit V", title: "Failure Recovery & Real-World Case Studies", progress: "Scheduled" },
          ].map((u, i) => (
            <div key={i} className="p-2.5 rounded-xl border border-slate-700/60 bg-slate-800/40 flex justify-between items-center">
              <div>
                <strong className="text-slate-200">{u.unit}:</strong> {u.title}
              </div>
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                {u.progress}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-2 flex justify-end">
          <button
            onClick={() => {
              notify(`Downloaded authorized course syllabus for ${course.code}`);
              closeModal();
            }}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Download size={13} /> Export Syllabus PDF
          </button>
        </div>
      </div>
    );
  };

  const handleOpenRoster = (course: FacultyCourse) => {
    openModal(
      `Enrolled Class Roster: ${course.code} (${currentClass?.name})`,
      <div className="space-y-3">
        <div className="text-xs text-slate-400">
          Total Enrolled: <strong className="text-slate-200">{currentClass?.students.length ?? 0} Students</strong> &bull; Minimum Cutoff: 75%
        </div>
        <div className="max-h-72 overflow-y-auto space-y-1.5">
          {currentClass?.students.map((st) => {
            const pct = Math.round((st.attended / Math.max(st.total, 1)) * 100);
            return (
              <div
                key={st.id}
                className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-between text-xs"
              >
                <div>
                  <strong className="text-slate-200">{st.name}</strong>
                  <span className="font-mono text-cyan-400 ml-2">({st.roll})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`font-mono font-bold ${pct >= 75 ? "text-emerald-400" : "text-rose-400"}`}>
                    {pct}% Attended
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                    {st.marks?.total ?? 65}/70 CIE
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">My Courses & Assigned Curriculum</h2>
          <p className="text-xs text-slate-400 mt-1">Manage courses, student rosters, and curriculum delivery</p>
        </div>
        <button
          onClick={handleAddCourse}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Elective
        </button>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((course) => (
          <div key={course.id} className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    {course.code}
                  </span>
                  <span className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    {course.status}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-100 mt-2">{course.name}</h3>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => notify(`Course settings updated for ${course.code}`)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-all"
                  title="Configure course"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteCourse(course.id, course.name)}
                  className="p-1.5 hover:bg-red-500/10 rounded-lg text-slate-400 hover:text-red-400 transition-all"
                  title="Remove course"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>{course.students} Students Enrolled</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span>{course.credits} Credits • Semester {course.sem}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => handleOpenSyllabus(course)}
                className="py-2 text-xs font-semibold bg-slate-800/50 hover:bg-slate-800 text-cyan-400 rounded-lg transition-all"
              >
                Syllabus
              </button>
              <button
                onClick={() => handleOpenRoster(course)}
                className="py-2 text-xs font-semibold bg-slate-800/50 hover:bg-slate-800 text-emerald-400 rounded-lg transition-all"
              >
                Class Roster
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* All Students */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="text-sm font-bold text-slate-100 mb-4">
          Enrolled Students — {currentClass?.name || "B.Tech CSE - Section A"}
        </h3>
        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-4 p-3 bg-slate-800/40 rounded-lg text-xs font-semibold text-slate-400 border border-slate-700/50">
            <div className="col-span-3">Name</div>
            <div className="col-span-2">Roll Number</div>
            <div className="col-span-3">Primary Course</div>
            <div className="col-span-2">Attendance</div>
            <div className="col-span-2">CIE Standing</div>
          </div>
          {currentClass?.students.map((st) => {
            const pct = Math.round((st.attended / Math.max(st.total, 1)) * 100);
            return (
              <div
                key={st.id}
                className="grid grid-cols-12 gap-4 p-3 rounded-lg bg-slate-800/20 border border-slate-700/30 text-xs text-slate-300 hover:bg-slate-800/30 transition-all items-center"
              >
                <div className="col-span-3 font-semibold text-slate-100 flex items-center gap-2">
                  <span>{st.name}</span>
                  {st.roll === "2303A51526" && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      Demo
                    </span>
                  )}
                </div>
                <div className="col-span-2 font-mono text-cyan-400">{st.roll}</div>
                <div className="col-span-3 text-slate-400 truncate">CS601: Distributed Systems</div>
                <div className="col-span-2 flex items-center gap-2">
                  <span className="font-mono">{pct}%</span>
                  <div className="w-14 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 85 ? "bg-emerald-500" : pct >= 75 ? "bg-cyan-500" : "bg-rose-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="col-span-2">
                  <span className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                    {st.marks?.total ?? 65}/70 CIE
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
