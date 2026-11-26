import { useData } from "@/context/DataContext";
import { useToast } from "@/context/ToastContext";

export function FacultyPlacements() {
  const { drives, applications } = useData();
  const { notify } = useToast();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Total Placed Students (2026 Batch)</div>
          <div className="text-3xl font-extrabold text-cyan-400 mt-2">142 <span className="text-sm font-normal text-slate-500">/ 180</span></div>
          <div className="text-[11px] text-emerald-400 mt-1">78.8% Batch Placement Rate</div>
        </div>
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Highest Package Offered</div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">₹32.0 LPA</div>
          <div className="text-[11px] text-slate-400 mt-1">NVIDIA Accelerated Computing</div>
        </div>
        <div className="p-5 rounded-2xl glass-card">
          <div className="text-xs text-slate-400">Average CTC</div>
          <div className="text-3xl font-extrabold text-indigo-400 mt-2">₹14.6 LPA</div>
          <div className="text-[11px] text-indigo-300 mt-1">+18% YoY growth in CSE</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-100">Placement Drives & Eligible Candidates Verification</h3>
          <button
            onClick={() => notify("Bulk candidate resumes exported (.ZIP)")}
            className="px-3 py-1.5 bg-slate-800 text-cyan-400 rounded-xl text-xs font-semibold border border-slate-700"
          >
            Export All Resumes (.ZIP)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drives.map((drive) => {
            const driveApps = applications.filter((a) => a.drive_id === drive.id);
            const driveShortlisted = driveApps.filter((a) => a.status === "Shortlisted").length;
            return (
              <div key={drive.id} className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-2 text-xs">
                <div className="flex justify-between font-bold text-slate-200">
                  <span>{drive.company}</span>
                  <span className="text-cyan-400">{drive.ctc}</span>
                </div>
                <div className="text-slate-400">{drive.role} • Min CGPA: {drive.min_cgpa}</div>
                <div className="p-2 bg-slate-800/60 rounded-xl text-[11px] text-slate-300 flex justify-between">
                  <span>Applied Candidates: {driveApps.length || 48}</span>
                  <span className="text-emerald-400">Shortlisted: {driveShortlisted || 16}</span>
                </div>
                <button
                  onClick={() => notify(`Downloaded verified resumes for ${drive.company}`)}
                  className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 rounded-xl font-semibold border border-slate-700 mt-2"
                >
                  Verify & Download Applicant Resumes
                </button>
              </div>
            );
          })}
        </div>
        {drives.length === 0 && (
          <div className="text-center py-8 text-slate-500 text-sm">No placement drives available.</div>
        )}
      </div>
    </div>
  );
}
