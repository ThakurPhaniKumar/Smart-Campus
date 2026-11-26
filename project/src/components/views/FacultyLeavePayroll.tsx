import { useState } from "react";
import { Plus, Download, FileText, CheckCircle2, Clock } from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { useModal } from "@/context/ModalContext";

interface LeaveRecord {
  type: string;
  dates: string;
  status: string;
  from: string;
}

export function FacultyLeavePayroll() {
  const { notify } = useToast();
  const { openModal, closeModal } = useModal();

  const [balances, setBalances] = useState({
    casual: { used: 4, total: 12 },
    sick: { used: 1, total: 8 },
    od: { used: 2, total: 10 },
    earned: { used: 3, total: 20 },
  });

  const [history, setHistory] = useState<LeaveRecord[]>([
    { type: "Casual Leave", dates: "Aug 28-29, 2026", status: "Approved", from: "HOD" },
    { type: "Sick Leave", dates: "Aug 25, 2026", status: "Approved", from: "Admin" },
    { type: "On Duty (OD)", dates: "Aug 20-21, 2026", status: "Approved", from: "Principal" },
  ]);

  const handleApplyLeave = () => {
    let leaveType: "casual" | "sick" | "od" | "earned" = "casual";
    let startVal = "2026-10-20";
    let endVal = "2026-10-21";
    let reasonVal = "";

    openModal(
      "Apply for Faculty Leave / On-Duty Permission",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reasonVal.trim()) {
            notify("Please state a brief reason for leave.");
            return;
          }

          const labelMap = {
            casual: "Casual Leave",
            sick: "Sick Leave",
            od: "On Duty (OD)",
            earned: "Earned Leave",
          };

          setBalances((prev) => ({
            ...prev,
            [leaveType]: { ...prev[leaveType], used: prev[leaveType].used + 1 },
          }));

          setHistory((prev) => [
            {
              type: labelMap[leaveType],
              dates: `${startVal} to ${endVal}`,
              status: "Pending HOD Approval",
              from: "HOD CSE",
            },
            ...prev,
          ]);

          closeModal();
          notify(`Leave application for ${labelMap[leaveType]} submitted to HOD office!`);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Leave Category</label>
          <select
            defaultValue="casual"
            onChange={(e) => (leaveType = e.target.value as any)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          >
            <option value="casual">Casual Leave ({balances.casual.total - balances.casual.used} days left)</option>
            <option value="sick">Sick Leave ({balances.sick.total - balances.sick.used} days left)</option>
            <option value="od">On Duty / Conference OD ({balances.od.total - balances.od.used} days left)</option>
            <option value="earned">Earned Leave ({balances.earned.total - balances.earned.used} days left)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date</label>
            <input
              type="date"
              defaultValue="2026-10-20"
              onChange={(e) => (startVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">End Date</label>
            <input
              type="date"
              defaultValue="2026-10-21"
              onChange={(e) => (endVal = e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Reason / Substitute Arrangement Details *</label>
          <textarea
            required
            rows={3}
            placeholder="e.g. Attending IEEE CloudCom International Conference. Lab periods covered by Prof. Vikram Das."
            onChange={(e) => (reasonVal = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-cyan-500"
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
            Submit Application
          </button>
        </div>
      </form>
    );
  };

  const handleDownloadPayslip = (month: string) => {
    openModal(
      `Monthly Salary Slip — ${month}`,
      <div className="space-y-4 text-xs">
        <div className="border border-slate-700/60 p-4 rounded-xl bg-slate-900/60 space-y-3">
          <div className="flex justify-between border-b border-slate-700 pb-2">
            <div>
              <strong className="text-slate-100 block text-sm">Smart Campus University of Technology</strong>
              <span className="text-slate-400">Faculty Salary Advisory & Computation Statement</span>
            </div>
            <span className="text-cyan-400 font-mono font-bold">{month}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 py-1">
            <div>Employee ID: <strong className="text-slate-200">FAC-CSE-012</strong></div>
            <div>Designation: <strong className="text-slate-200">Associate Professor</strong></div>
            <div>Department: <strong className="text-slate-200">Computer Science & Engg</strong></div>
            <div>Bank A/C: <strong className="text-slate-200">HDFC *******4920</strong></div>
          </div>

          <div className="border-t border-slate-700 pt-2 space-y-1">
            <SalaryItem label="Basic Pay (Band IV)" amount="₹96,000" />
            <SalaryItem label="Dearness Allowance (DA 12%)" amount="₹11,520" />
            <SalaryItem label="House Rent Allowance (HRA)" amount="₹19,200" />
            <SalaryItem label="Academic Research Allowance" amount="₹8,000" />
            <SalaryItem label="Employees Provident Fund (EPF)" amount="-₹9,600" negative />
            <SalaryItem label="Professional Tax & TDS" amount="-₹5,200" negative />
          </div>

          <div className="border-t border-slate-700 pt-2 flex justify-between font-bold text-sm text-cyan-300">
            <span>Net Take-Home Disbursed:</span>
            <span className="text-emerald-400 font-mono">₹1,19,920.00</span>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={() => {
              notify(`Salary slip for ${month} downloaded (.PDF)`);
              closeModal();
            }}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold flex items-center gap-1.5"
          >
            <Download size={14} /> Download PDF Receipt
          </button>
        </div>
      </div>
    );
  };

  const handleRequestDocument = () => {
    let docType = "Experience Certificate";
    openModal(
      "Request Official Certificate / Letter",
      <form
        onSubmit={(e) => {
          e.preventDefault();
          closeModal();
          notify(`Request for ${docType} sent to Administration. You will be notified when ready.`);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Document Type</label>
          <select
            defaultValue="Experience Certificate"
            onChange={(e) => (docType = e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500"
          >
            <option value="Experience Certificate">Experience Certificate</option>
            <option value="Salary Certificate">Salary Certificate (for Bank Loan / Visa)</option>
            <option value="Institutional Affiliation Letter">Institutional Affiliation Letter</option>
            <option value="Bonafide Faculty Certificate">Bonafide Faculty Certificate</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={closeModal} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold">
            Cancel
          </button>
          <button type="submit" className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-xs font-bold">
            Submit Request
          </button>
        </div>
      </form>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leave Management */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Leave Management</h2>
              <p className="text-xs text-slate-400 mt-1">Apply and track leave requests</p>
            </div>
            <button
              onClick={handleApplyLeave}
              className="px-3 py-2 text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 text-white rounded-lg flex items-center gap-1 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Apply Leave
            </button>
          </div>

          {/* Leave Balance */}
          <div className="space-y-3 mb-6">
            <LeaveBalanceCard label="Casual Leave (CL)" used={balances.casual.used} total={balances.casual.total} color="cyan" />
            <LeaveBalanceCard label="Sick Leave (SL)" used={balances.sick.used} total={balances.sick.total} color="emerald" />
            <LeaveBalanceCard label="On Duty (OD)" used={balances.od.used} total={balances.od.total} color="blue" />
            <LeaveBalanceCard label="Earned Leave (EL)" used={balances.earned.used} total={balances.earned.total} color="indigo" />
          </div>

          {/* Leave History */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800">
            <h3 className="text-sm font-bold text-slate-100 mb-3">Recent Leave Applications</h3>
            <div className="space-y-2">
              {history.map((leave, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/30 border border-slate-700/50"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{leave.type}</p>
                    <p className="text-[10px] text-slate-400">{leave.dates}</p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded ${
                        leave.status.includes("Pending")
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      }`}
                    >
                      {leave.status}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-0.5">{leave.from}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Payroll */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">Payroll & Compensation</h2>
              <p className="text-xs text-slate-400 mt-1">View salary slips and payment history</p>
            </div>
          </div>

          {/* Current Month Salary */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800 mb-6 bg-gradient-to-br from-slate-800/40 to-slate-800/20">
            <div className="flex justify-between items-start mb-2">
              <p className="text-xs text-slate-400">Current Month Salary (August 2026)</p>
              <button
                onClick={() => handleDownloadPayslip("August 2026")}
                className="text-cyan-400 hover:text-cyan-300 text-xs font-semibold flex items-center gap-1"
              >
                <Download size={13} /> View Slip
              </button>
            </div>
            <div className="flex items-end gap-3 mb-4">
              <div>
                <span className="text-4xl font-bold text-cyan-400">₹96,000</span>
                <p className="text-[10px] text-slate-400 mt-1">Monthly Basic Pay</p>
              </div>
              <span className="px-3 py-1.5 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30 ml-auto">
                Credited
              </span>
            </div>
            <div className="space-y-2 pt-4 border-t border-slate-700">
              <SalaryItem label="Basic Salary" amount="₹96,000" />
              <SalaryItem label="Dearness Allowance (DA)" amount="₹11,520" />
              <SalaryItem label="Provident Fund" amount="-₹9,600" negative />
              <SalaryItem label="Tax Deduction" amount="-₹5,200" negative />
            </div>
          </div>

          {/* Salary History */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800">
            <h3 className="text-sm font-bold text-slate-100 mb-3">Salary Slips Archive</h3>
            <div className="space-y-2">
              {["July 2026", "June 2026", "May 2026", "April 2026"].map((month, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/30 border border-slate-700/50"
                >
                  <span className="text-xs font-semibold text-slate-300">{month}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-200">₹96,000</span>
                    <button
                      onClick={() => handleDownloadPayslip(month)}
                      className="text-cyan-400 hover:text-cyan-300 text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Download size={11} /> Slip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Documents & Certificates */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-100">Documents & Certificates</h3>
          <button
            onClick={handleRequestDocument}
            className="px-3 py-1.5 text-xs font-semibold bg-slate-700/50 hover:bg-slate-700 text-cyan-400 rounded-lg flex items-center gap-1 transition-all"
          >
            <Plus className="w-3.5 h-3.5" /> Request Document
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { type: "Experience Certificate", date: "2024", status: "Available" },
            { type: "Salary Certificate", date: "Current", status: "Available" },
            { type: "Institutional ID Card Pass", date: "2023", status: "Available" },
            { type: "Affiliation & Grant Letter", date: "2024", status: "Pending" },
          ].map((doc, i) => (
            <div
              key={i}
              className="p-4 rounded-lg bg-slate-800/30 border border-slate-700/50 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-200">{doc.type}</p>
                <p className="text-[10px] text-slate-400">{doc.date}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-bold px-2 py-1 rounded ${
                    doc.status === "Available"
                      ? "bg-emerald-500/20 text-emerald-400"
                      : "bg-amber-500/20 text-amber-400"
                  }`}
                >
                  {doc.status}
                </span>
                {doc.status === "Available" && (
                  <button
                    onClick={() => notify(`Downloaded ${doc.type}`)}
                    className="p-1 rounded text-cyan-400 hover:text-cyan-300"
                  >
                    <Download size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LeaveBalanceCard({ label, used, total, color }: { label: string; used: number; total: number; color: string }) {
  const percentage = (used / total) * 100;
  const colorMap: Record<string, string> = {
    cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
    emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    blue: "border-blue-500/30 bg-blue-500/10 text-blue-400",
    indigo: "border-indigo-500/30 bg-indigo-500/10 text-indigo-400",
  };
  return (
    <div className={`glass-panel rounded-xl p-4 border ${colorMap[color]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-slate-300">{label}</span>
        <span className="text-xs font-bold font-mono">{total - used} Remaining</span>
      </div>
      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${percentage}%`, background: "currentColor", opacity: 0.6 }}
        />
      </div>
      <p className="text-[10px] text-slate-400 mt-1">{used}/{total} Days Used</p>
    </div>
  );
}

function SalaryItem({ label, amount, negative }: { label: string; amount: string; negative?: boolean }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-slate-400">{label}</span>
      <span className={negative ? "text-rose-400 font-semibold" : "text-slate-300"}>{amount}</span>
    </div>
  );
}
