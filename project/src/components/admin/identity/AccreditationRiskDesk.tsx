import React, { useState } from "react";
import {
  Award,
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Users,
  Building2,
  FileText,
  CheckCircle2,
  Download,
  Send,
  Sparkles,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { useToast } from "@/context/ToastContext";
import { identityRegistryService } from "@/services/identityRegistryService";

export function AccreditationRiskDesk() {
  const { notify } = useToast();
  const [selectedCriterion, setSelectedCriterion] = useState<number | null>(null);

  const naacCriteria = [
    {
      num: 1,
      title: "Curricular Aspects",
      weight: 150,
      score: 141,
      percent: 94,
      status: "Excellent",
      details: "CBCS curriculum adoption across all 12 departments, dynamic industry electives & NEP 2020 compliance.",
    },
    {
      num: 2,
      title: "Teaching-Learning and Evaluation",
      weight: 350,
      score: 308,
      percent: 88,
      status: "Very Good",
      details: "Continuous Internal Evaluation (40M) automation, student-faculty ratio 1.5:1, and mentoring coverage.",
    },
    {
      num: 3,
      title: "Research, Innovations and Extension",
      weight: 250,
      score: 205,
      percent: 82,
      status: "Good",
      details: "Faculty publications in Scopus/WoS, student startup incubators & sponsored research grants.",
    },
    {
      num: 4,
      title: "Infrastructure and Learning Resources",
      weight: 100,
      score: 96,
      percent: 96,
      status: "Outstanding",
      details: "Fully Wi-Fi enabled smart campus, RFID automated central library, high-performance computing clusters.",
    },
    {
      num: 5,
      title: "Student Support and Progression",
      weight: 130,
      score: 118,
      percent: 91,
      status: "Excellent",
      details: "Career placements (89% placed), competitive exam coaching, and student grievance redressal.",
    },
    {
      num: 6,
      title: "Governance, Leadership and Management",
      weight: 100,
      score: 89,
      percent: 89,
      status: "Very Good",
      details: "E-governance implemented across admissions, fees, examinations, and statutory audit compliance.",
    },
    {
      num: 7,
      title: "Institutional Values and Best Practices",
      weight: 100,
      score: 95,
      percent: 95,
      status: "Outstanding",
      details: "Solar energy microgrid, rainwater harvesting, zero-waste campus & green audit certification.",
    },
  ];

  const totalScore = naacCriteria.reduce((sum, c) => sum + c.score, 0);
  const totalWeight = naacCriteria.reduce((sum, c) => sum + c.weight, 0);
  const projectedCgpa = ((totalScore / totalWeight) * 4).toFixed(2);

  // Risk Radar Data
  const highRiskCount = 42;
  const moderateRiskCount = 118;
  const safeCount = 1340;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Summary Card */}
      <div className="p-6 rounded-3xl border border-purple-500/30 bg-gradient-to-br from-purple-950/30 via-slate-900/60 to-slate-950 text-slate-100 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30 shadow-inner">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40 uppercase tracking-wider">
                <Sparkles className="w-3 h-3" />
                <span>NAAC &bull; NBA &bull; NIRF Institutional Intelligence</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-1">
                University Accreditation & Predictive Risk Radar
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => notify("Generating statutory NAAC Self-Study Report (SSR) dossier...")}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/25 transition"
            >
              <FileText className="w-4 h-4" />
              <span>Export SSR Dossier</span>
            </button>
          </div>
        </div>

        {/* 4 Big Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Projected NAAC Grade</div>
            <div className="text-2xl sm:text-3xl font-black text-purple-400 mt-1">A++</div>
            <div className="text-[10px] text-purple-300 font-mono mt-0.5">CGPA: {projectedCgpa} / 4.00</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Accreditation Score</div>
            <div className="text-2xl sm:text-3xl font-black text-white mt-1">
              {totalScore} <span className="text-sm font-normal text-slate-500">/ {totalWeight}</span>
            </div>
            <div className="text-[10px] text-emerald-400 font-mono mt-0.5">89.4% Total Benchmark</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">High Risk Students</div>
            <div className="text-2xl sm:text-3xl font-black text-rose-400 mt-1">{highRiskCount}</div>
            <div className="text-[10px] text-rose-300 font-mono mt-0.5">Deficit &bull; Low CIE Marks</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Faculty-Student Ratio</div>
            <div className="text-2xl sm:text-3xl font-black text-cyan-400 mt-1">1:1.5</div>
            <div className="text-[10px] text-cyan-300 font-mono mt-0.5">Top 5% Nationwide Tier</div>
          </div>
        </div>
      </div>

      {/* Two Column Grid: Criteria Assessment + Predictive Risk Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: NAAC 7 Criteria Progress Bars (7 Cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl border border-slate-800 bg-slate-900/50 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              <span>NAAC Statutory Criteria Scorecards</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">7 Criteria Assessed</span>
          </div>

          <div className="space-y-3.5">
            {naacCriteria.map((c) => (
              <div
                key={c.num}
                onClick={() => setSelectedCriterion(selectedCriterion === c.num ? null : c.num)}
                className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 hover:border-slate-700 transition cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-lg bg-purple-500/15 text-purple-300 font-mono font-bold flex items-center justify-center text-[11px]">
                      C{c.num}
                    </span>
                    <span className="font-bold text-white">{c.title}</span>
                  </div>
                  <div className="flex items-center space-x-2 font-mono text-[11px]">
                    <span className="text-slate-400">
                      {c.score}/{c.weight}
                    </span>
                    <span className="font-bold text-purple-400">{c.percent}%</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${c.percent}%` }}
                  />
                </div>

                {selectedCriterion === c.num && (
                  <p className="text-[11px] text-slate-300 pt-1 leading-relaxed border-t border-slate-800 animate-fade-in">
                    {c.details}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Academic Risk Radar & Immediate Intervention (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Risk Breakdown Card */}
          <div className="p-6 rounded-3xl border border-slate-800 bg-slate-900/50 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Predictive Academic Risk Radar</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">1,500 Monitored</span>
            </div>

            <div className="space-y-3">
              {/* High Risk Tier */}
              <div className="p-3.5 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-rose-300 flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span>High Failure / Exam Bar Risk</span>
                  </span>
                  <span className="font-bold font-mono text-rose-400">{highRiskCount} Students</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Attendance &lt; 70% and CIE internal marks &lt; 40%. Mandatory condonation hearing needed.
                </p>
              </div>

              {/* Moderate Risk Tier */}
              <div className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-950/20 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-300">Moderate Academic Watchlist</span>
                  <span className="font-bold font-mono text-amber-400">{moderateRiskCount} Students</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Attendance between 70%–75%. Assigned to faculty mentor counseling desks.
                </p>
              </div>

              {/* Safe Tier */}
              <div className="p-3.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-300">Statutory Compliant Zone</span>
                  <span className="font-bold font-mono text-emerald-400">{safeCount} Students</span>
                </div>
                <p className="text-[10px] text-slate-400">
                  Full exam eligibility confirmed &bull; CGPA aggregate: 8.42.
                </p>
              </div>
            </div>

            {/* Immediate Automated Actions */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-300">Automated Intervention Workflows:</div>
              <button
                onClick={() => notify("SMS and email condonation notices dispatched to 42 parents.")}
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-xs text-white font-semibold transition"
              >
                <span className="flex items-center space-x-2">
                  <Send className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Dispatch Parent Alert Letters (42)</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => notify("1-on-1 counseling appointments scheduled with faculty mentors.")}
                className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-800 text-xs text-white font-semibold transition"
              >
                <span className="flex items-center space-x-2">
                  <Users className="w-3.5 h-3.5 text-purple-400" />
                  <span>Assign Mandatory Mentor Remediation</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
