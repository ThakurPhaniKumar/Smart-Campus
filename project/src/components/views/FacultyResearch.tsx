import { useState } from "react";
import { Plus, ExternalLink, Award, FileText, CheckCircle2 } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";

interface ResearchProject {
  title: string;
  status: "In Progress" | "Proposal Stage" | "Completed";
  funding: string;
  agency: string;
  timeline: string;
  coPI: string;
}

const INITIAL_PROJECTS: ResearchProject[] = [
  {
    title: "Fault-Tolerant Distributed Consensus in Edge Clusters",
    status: "In Progress",
    funding: "₹8.5 Lakhs",
    agency: "SERB - DST India",
    timeline: "2025 - 2027 (14 mos left)",
    coPI: "Prof. Meenakshi Sundaram",
  },
  {
    title: "Low-Power Transformer Inference for Embedded IoT",
    status: "In Progress",
    funding: "₹5.0 Lakhs",
    agency: "AICTE Research Promotion Scheme",
    timeline: "2026 - 2027 (8 mos left)",
    coPI: "Dr. Mahesh Natarajan",
  },
  {
    title: "Byzantine Agreement in Heterogeneous Wireless Networks",
    status: "Proposal Stage",
    funding: "₹12.0 Lakhs (Requested)",
    agency: "DRDO CARS Grant",
    timeline: "Proposal under technical review",
    coPI: "Dr. Arvind Swaminathan",
  },
];

export function FacultyResearch() {
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();

  const [projects, setProjects] = useState<ResearchProject[]>(INITIAL_PROJECTS);

  const handleAddProject = () => {
    let titleVal = "";
    let fundingVal = "₹5 Lakhs";
    let agencyVal = "DST / AICTE";
    let timelineVal = "12 months";
    let coPIVal = "";

    openModal(
      "Register New Research Grant / Sponsored Project",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!titleVal.trim()) {
            notify("Please enter project title.");
            return;
          }

          const newProj: ResearchProject = {
            title: titleVal,
            status: "In Progress",
            funding: fundingVal,
            agency: agencyVal,
            timeline: timelineVal,
            coPI: coPIVal || "Self",
          };

          setProjects((prev) => [newProj, ...prev]);
          closeModal();
          notify(`Research project "${newProj.title}" recorded!`);
        }}
        className="space-y-4 text-xs"
      >
        <div>
          <label className="block text-slate-300 font-semibold mb-1">Project Investigation Title *</label>
          <input
            type="text"
            required
            placeholder="e.g. Scalable Vectorized Graph Analytics for Biomedical Networks"
            onChange={(e) => (titleVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200 outline-none focus:border-cyan-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Sponsoring / Funding Agency</label>
            <input
              type="text"
              defaultValue="SERB / DST India"
              onChange={(e) => (agencyVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Sanctioned Grant Amount</label>
            <input
              type="text"
              defaultValue="₹8.0 Lakhs"
              onChange={(e) => (fundingVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Duration & Timeline</label>
            <input
              type="text"
              defaultValue="24 Months (2026 - 2028)"
              onChange={(e) => (timelineVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Co-Principal Investigator</label>
            <input
              type="text"
              placeholder="e.g. Dr. Ramesh Gupta"
              onChange={(e) => (coPIVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold">
            Cancel
          </button>
          <button type="submit" className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold">
            Record Project
          </button>
        </div>
      </form>
    );
  };

  const handleViewProject = (p: ResearchProject) => {
    openModal(
      `Project Dossier: ${p.title}`,
      <div className="space-y-4 text-xs">
        <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700 space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Funding Agency:</span>
            <strong className="text-slate-200">{p.agency}</strong>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Total Sanctioned Grant:</span>
            <strong className="text-emerald-400 font-mono text-sm">{p.funding}</strong>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Timeline / Status:</span>
            <span className="text-cyan-400 font-bold">{p.timeline} ({p.status})</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Collaborating Co-PI:</span>
            <strong className="text-slate-200">{p.coPI}</strong>
          </div>
        </div>

        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
          <span className="text-slate-400 block font-semibold">Research Output & Deliverables:</span>
          <p className="text-slate-300 leading-relaxed">
            Targeting 2 IEEE Transactions publications, 1 Open Source GitHub repository with distributed benchmarks, and 1 Patent application.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-100">Research & Sponsored Projects</h2>
          <p className="text-xs text-slate-400 mt-1">Track funded research, publications, citations, and patents</p>
        </div>
        <button
          onClick={handleAddProject}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      {/* Research Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Active Projects" value={String(projects.length)} color="cyan" />
        <StatCard label="Scopus Publications" value="14" color="blue" />
        <StatCard label="Google Scholar Citations" value="184" color="emerald" />
        <StatCard label="h-Index" value="8" color="violet" />
      </div>

      {/* Active Research Projects */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-100">Active Grants & Funded Projects</h3>
          <span className="text-xs text-slate-400">Total Sponsored Funding: ₹25.5 Lakhs</span>
        </div>
        <div className="space-y-3 p-6">
          {projects.map((project, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:bg-slate-800/50 transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-sm font-semibold text-slate-100">{project.title}</h4>
                <span
                  className={`text-[10px] font-bold px-2 py-1 rounded border ${
                    project.status === "In Progress"
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      : "bg-amber-500/20 text-amber-400 border-amber-500/30"
                  }`}
                >
                  {project.status}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-400 mb-3">
                <div>
                  <p className="text-[10px] text-slate-500">Agency</p>
                  <p className="font-semibold text-slate-200">{project.agency}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Grant Budget</p>
                  <p className="font-semibold text-emerald-400 font-mono">{project.funding}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500">Timeline</p>
                  <p className="font-semibold text-slate-200">{project.timeline}</p>
                </div>
                <div className="flex items-center">
                  <button
                    onClick={() => handleViewProject(project)}
                    className="text-cyan-400 hover:text-cyan-300 text-xs font-semibold"
                  >
                    View Details &rarr;
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    violet: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  };
  return (
    <div className={`glass-panel rounded-2xl p-4 border ${colorMap[color]}`}>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
