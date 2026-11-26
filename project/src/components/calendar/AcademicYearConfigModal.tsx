import React, { useState } from "react";
import { X, Calendar, CheckCircle2, ShieldCheck } from "lucide-react";
import { academicCalendarService } from "@/services/academicCalendarService";
import type { AcademicYearConfig } from "@/types/academicCalendar.types";
import { useToast } from "@/context/ToastContext";

interface AcademicYearConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AcademicYearConfigModal({ isOpen, onClose }: AcademicYearConfigModalProps) {
  const { notify } = useToast();
  const [config, setConfig] = useState<AcademicYearConfig>(() =>
    academicCalendarService.getAcademicYearConfig()
  );

  if (!isOpen) return null;

  const handleSave = () => {
    academicCalendarService.updateAcademicYearConfig(config);
    notify(`Academic Year ${config.academicYear} configurations saved.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-2xl p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Academic Year & Term Configuration</h3>
              <p className="text-xs text-slate-400">Institutional working days, registration & examination periods</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="space-y-1">
            <label className="text-slate-400 font-semibold">Active Academic Session</label>
            <input
              type="text"
              value={config.academicYear}
              onChange={(e) => setConfig({ ...config, academicYear: e.target.value })}
              className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white font-mono"
            />
          </div>

          {/* Odd Semester */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-cyan-300">{config.oddSemester.name}</h4>
              <span className="font-mono text-slate-400">{config.oddSemester.totalWorkingDays} Working Days</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-500 block text-[10px]">Term Start Date</label>
                <input
                  type="date"
                  value={config.oddSemester.startDate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      oddSemester: { ...config.oddSemester, startDate: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-500 block text-[10px]">Term End Date</label>
                <input
                  type="date"
                  value={config.oddSemester.endDate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      oddSemester: { ...config.oddSemester, endDate: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-500 block text-[10px]">CIE-1 Exam Window</label>
                <input
                  type="date"
                  value={config.oddSemester.cie1Start}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      oddSemester: { ...config.oddSemester, cie1Start: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-500 block text-[10px]">SEE Final Exam Window</label>
                <input
                  type="date"
                  value={config.oddSemester.seeStart}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      oddSemester: { ...config.oddSemester, seeStart: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Even Semester */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-emerald-300">{config.evenSemester.name}</h4>
              <span className="font-mono text-slate-400">{config.evenSemester.totalWorkingDays} Working Days</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-500 block text-[10px]">Term Start Date</label>
                <input
                  type="date"
                  value={config.evenSemester.startDate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      evenSemester: { ...config.evenSemester, startDate: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-500 block text-[10px]">Term End Date</label>
                <input
                  type="date"
                  value={config.evenSemester.endDate}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      evenSemester: { ...config.evenSemester, endDate: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-500 block text-[10px]">CIE-1 Exam Window</label>
                <input
                  type="date"
                  value={config.evenSemester.cie1Start}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      evenSemester: { ...config.evenSemester, cie1Start: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-500 block text-[10px]">SEE Final Exam Window</label>
                <input
                  type="date"
                  value={config.evenSemester.seeStart}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      evenSemester: { ...config.evenSemester, seeStart: e.target.value },
                    })
                  }
                  className="w-full p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800 text-xs">
          <button onClick={onClose} className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white">
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-1.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
          >
            Save Session Config
          </button>
        </div>
      </div>
    </div>
  );
}
