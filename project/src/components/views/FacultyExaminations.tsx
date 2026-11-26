import { useState } from "react";
import { Plus, Download, Edit2, Eye, CheckCircle2, Clock, Calendar, FileText } from "lucide-react";
import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";

interface ExamItem {
  id: number;
  code: string;
  name: string;
  date: string;
  students: number;
  status: "Scheduled" | "Evaluated" | "In Evaluation";
  marked: number;
  maxMarks: number;
}

const INITIAL_EXAMS: ExamItem[] = [
  { id: 1, code: "CS601", name: "Continuous Mid-Term 1", date: "Sep 28, 2026", students: 40, status: "Evaluated", marked: 40, maxMarks: 25 },
  { id: 2, code: "CS602", name: "Continuous Mid-Term 1", date: "Sep 30, 2026", students: 42, status: "Evaluated", marked: 42, maxMarks: 25 },
  { id: 3, code: "CS601", name: "Mid-Term 2 Examination", date: "Oct 24, 2026", students: 40, status: "Scheduled", marked: 0, maxMarks: 25 },
  { id: 4, code: "CS603", name: "Mid-Term 2 Examination", date: "Oct 28, 2026", students: 38, status: "Scheduled", marked: 0, maxMarks: 25 },
];

export function FacultyExaminations() {
  const { classes } = useData();
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();

  const [exams, setExams] = useState<ExamItem[]>(INITIAL_EXAMS);
  const currentClass = classes.find((c) => c.id === "CLASS_CSE_A") || classes[0];

  const handleNewExam = () => {
    let codeVal = "CS601";
    let nameVal = "";
    let dateVal = "2026-11-10";
    let maxVal = 25;

    openModal(
      "Schedule New Examination / CIE Test",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!nameVal.trim()) {
            notify("Please enter examination name.");
            return;
          }

          const newEx: ExamItem = {
            id: Date.now(),
            code: codeVal,
            name: nameVal,
            date: dateVal,
            students: currentClass?.students.length ?? 40,
            status: "Scheduled",
            marked: 0,
            maxMarks: Number(maxVal),
          };

          setExams((prev) => [newEx, ...prev]);
          closeModal();
          notify(`Exam "${newEx.name}" scheduled for ${newEx.code} on ${newEx.date}!`);
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Subject Code</label>
            <select
              defaultValue="CS601"
              onChange={(e) => (codeVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            >
              <option value="CS601">CS601 — Distributed & Cloud Computing</option>
              <option value="CS602">CS602 — Transformer Neural Networks</option>
              <option value="CS603">CS603 — High-Performance Computing</option>
              <option value="CS604">CS604 — Compiler Design</option>
              <option value="CS605L">CS605L — DevOps & Clusters Lab</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Max Marks</label>
            <input
              type="number"
              defaultValue={25}
              min={10}
              max={100}
              onChange={(e) => (maxVal = Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Exam / Test Name *</label>
          <input
            type="text"
            required
            placeholder="e.g. Continuous Assessment Test 2 (Units III & IV)"
            onChange={(e) => (nameVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Scheduled Date</label>
          <input
            type="date"
            defaultValue="2026-11-10"
            onChange={(e) => (dateVal = e.target.value)}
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
            Schedule Exam
          </button>
        </div>
      </form>
    );
  };

  const handleExportSheet = (exam: ExamItem) => {
    notify(`Exported marks tabulation sheet (.CSV) for ${exam.code} ${exam.name}`);
  };

  const handleViewExam = (exam: ExamItem) => {
    openModal(
      `Exam Dossier: ${exam.code} — ${exam.name}`,
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3 p-3 bg-slate-800/60 rounded-xl border border-slate-700 text-xs">
          <div>
            <span className="text-slate-400 block">Date of Exam:</span>
            <strong className="text-slate-200">{exam.date}</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Maximum Weightage:</span>
            <strong className="text-cyan-400 font-mono">{exam.maxMarks} Marks (CIE Component)</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Students Eligible:</span>
            <strong className="text-slate-200">{exam.students} Students</strong>
          </div>
          <div>
            <span className="text-slate-400 block">Evaluation Status:</span>
            <span className="text-emerald-400 font-bold">{exam.marked}/{exam.students} Evaluated</span>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Syllabus Units Tested:</h4>
          <ul className="list-disc list-inside space-y-1 text-slate-400">
            <li>Unit I: Distributed System Models, Communication & RPC Stubs</li>
            <li>Unit II: Consensus Algorithms, Raft Protocols & Leader Elections</li>
          </ul>
        </div>
      </div>
    );
  };

  const handleSaveMarks = () => {
    notify("Internal examination scores updated and synced to student gradebooks!");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Examinations & Marks Management</h2>
          <p className="text-xs text-slate-400 mt-1">Create exams, conduct assessments, and manage continuous marks entry</p>
        </div>
        <button
          onClick={handleNewExam}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
        >
          <Plus className="w-4 h-4" /> New Exam
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatBox label="Total Exams" value={String(exams.length)} color="cyan" />
        <StatBox
          label="Pending Evaluation"
          value={String(exams.filter((e) => e.status !== "Evaluated").length)}
          color="amber"
        />
        <StatBox label="Evaluated Papers" value="82" color="rose" />
      </div>

      {/* Exams List */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-100">Upcoming & Recent Examinations</h3>
          <span className="text-xs text-slate-400">Showing {exams.length} examinations</span>
        </div>
        <div className="space-y-2 p-6">
          {exams.map((exam) => (
            <div
              key={exam.id}
              className="p-4 rounded-xl border border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/50 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded border border-cyan-500/30">
                      {exam.code}
                    </span>
                    <span className="text-sm font-bold text-slate-100">{exam.name}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded border ${
                        exam.status === "Scheduled"
                          ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      }`}
                    >
                      {exam.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {exam.date}
                    </span>
                    <span>{exam.students} Students</span>
                    <span className="text-emerald-400 font-semibold">
                      {exam.marked}/{exam.students} Marks Entered
                    </span>
                    <span className="text-slate-400 font-mono">Max: {exam.maxMarks}M</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const el = document.getElementById("marks-entry-panel");
                      el?.scrollIntoView({ behavior: "smooth" });
                      notify(`Opened marks entry for ${exam.name}`);
                    }}
                    className="px-3 py-2 text-xs font-semibold bg-slate-700/50 hover:bg-slate-700 text-cyan-400 rounded-lg flex items-center gap-1 transition-all"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Marks Entry
                  </button>
                  <button
                    onClick={() => handleExportSheet(exam)}
                    className="px-3 py-2 text-xs font-semibold bg-slate-700/50 hover:bg-slate-700 text-blue-400 rounded-lg flex items-center gap-1 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" /> Sheet
                  </button>
                  <button
                    onClick={() => handleViewExam(exam)}
                    className="p-2 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg transition-all"
                    title="View exam specifications"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Marks Entry Panel */}
      <div id="marks-entry-panel" className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-100">
              Quick Marks Entry — CS601 Distributed Systems Mid-Term 1
            </h3>
            <p className="text-xs text-slate-400">
              Enter individual student scores (Max: 25 marks). Updates will automatically reflect on student dashboards.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            CIE Component 1
          </span>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-5 gap-2 p-3 bg-slate-800/40 rounded text-xs font-semibold text-slate-400 border border-slate-700/50">
            <div>Roll No</div>
            <div>Name</div>
            <div>Max Marks</div>
            <div>Obtained</div>
            <div>Status</div>
          </div>
          {currentClass?.students.map((st) => (
            <div
              key={st.id}
              className="grid grid-cols-5 gap-2 p-3 bg-slate-800/20 rounded border border-slate-700/30 text-xs items-center"
            >
              <div className="text-cyan-400 font-mono">{st.roll}</div>
              <div className="text-slate-200 font-semibold flex items-center gap-1">
                <span>{st.name}</span>
                {st.roll === "2303A51526" && (
                  <span className="px-1 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-300">Demo</span>
                )}
              </div>
              <div className="text-slate-400 font-mono">25</div>
              <input
                type="number"
                defaultValue={st.marks?.mid1 ?? 24}
                className="bg-slate-700/50 border border-slate-600 rounded px-2 py-1 text-slate-200 text-center font-bold font-mono focus:border-cyan-500 outline-none"
                max="25"
                min="0"
              />
              <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded text-center font-semibold">
                Entered
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveMarks}
          className="mt-4 w-full py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-cyan-500/20"
        >
          Save Marks & Sync with Student Scorecards
        </button>
      </div>

      {/* Results Publication */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-100">Result Publication Status</h3>
          <span className="text-[10px] font-bold px-2 py-1 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
            Published
          </span>
        </div>
        <div className="space-y-2">
          {[
            "CS601: Distributed & Cloud Computing",
            "CS602: Transformer Neural Networks & LLMs",
            "CS603: High-Performance Computing",
          ].map((title, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-800/30 border border-slate-700/50"
            >
              <div>
                <p className="text-xs font-semibold text-slate-200">{title} — Mid-1 Results</p>
                <p className="text-[10px] text-slate-400">Published on Oct {2 + i * 2}, 2026</p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
    amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    rose: "border-rose-500/30 bg-rose-500/10 text-rose-400",
  };
  return (
    <div className={`glass-panel rounded-2xl p-4 border ${colorMap[color]}`}>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
