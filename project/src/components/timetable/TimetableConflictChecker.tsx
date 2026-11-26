import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { TimetableConflict } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface TimetableConflictCheckerProps {
  conflict: TimetableConflict | null;
  isValidating?: boolean;
}

export const TimetableConflictChecker: React.FC<TimetableConflictCheckerProps> = ({
  conflict,
  isValidating,
}) => {
  const { isDarkMode } = useTheme();

  if (isValidating) {
    return (
      <div
        className={`p-3 rounded-xl border flex items-center gap-2 text-xs animate-pulse ${
          isDarkMode
            ? 'bg-[#0B2923] border-[#2DD4BF]/20 text-[#A7C4B5]'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        <span>Validating scheduling constraints across faculty & classrooms...</span>
      </div>
    );
  }

  if (!conflict) {
    return (
      <div
        className={`p-3 rounded-xl border flex items-center gap-2 text-xs ${
          isDarkMode
            ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
            : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
        <span className="font-medium">
          Zero conflicts detected. Faculty availability and classroom allotments are verified.
        </span>
      </div>
    );
  }

  return (
    <div
      className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs ${
        conflict.severity === 'error'
          ? isDarkMode
            ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
            : 'bg-rose-50 border-rose-200 text-rose-800'
          : isDarkMode
          ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
          : 'bg-amber-50 border-amber-200 text-amber-800'
      }`}
    >
      {conflict.severity === 'error' ? (
        <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
      ) : (
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      )}
      <div className="flex-1">
        <div className="font-bold flex items-center gap-1.5">
          <span>{conflict.severity === 'error' ? 'Scheduling Conflict Detected' : 'Notice / Constraint'}</span>
          <span className="mono text-[10px] px-1.5 py-0.2 rounded bg-black/20 font-normal uppercase">
            {conflict.type.replace(/_/g, ' ')}
          </span>
        </div>
        <p className="mt-0.5 leading-relaxed opacity-90">{conflict.message}</p>
      </div>
    </div>
  );
};
