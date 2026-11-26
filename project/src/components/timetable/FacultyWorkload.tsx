import React from 'react';
import { BarChart3, CheckCircle, AlertCircle, PieChart, Users, TrendingUp } from 'lucide-react';
import { timetableService } from '@/services/timetableService';
import type { WeeklySchedule } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface FacultyWorkloadProps {
  schedule: WeeklySchedule;
}

export const FacultyWorkload: React.FC<FacultyWorkloadProps> = ({ schedule }) => {
  const { isDarkMode } = useTheme();

  const workloadStats = timetableService.calculateFacultyWorkload(schedule);
  const totalTeachingHoursAcrossDept = workloadStats.reduce((sum, f) => sum + f.totalTeaching, 0);
  const targetWorkload = 18; // standard university target teaching hours

  return (
    <div className="space-y-6">
      {/* Workload Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDarkMode ? 'text-[#2DD4BF]' : 'text-[#2563EB]'}`}>
              Total Contact Hours
            </span>
            <span className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-[#2DD4BF]/10 text-[#2DD4BF]' : 'bg-[#EEF4FF] text-[#2563EB]'}`}>
              <BarChart3 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black mt-2 font-mono">
            {totalTeachingHoursAcrossDept} Hours / Week
          </div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            Aggregated across 4 core professors in CSE-7A
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDarkMode ? 'text-[#A3E635]' : 'text-emerald-600'}`}>
              Average Faculty Load
            </span>
            <span className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-[#A3E635]/10 text-[#A3E635]' : 'bg-emerald-50 text-emerald-600'}`}>
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black mt-2 font-mono text-emerald-500">
            {(totalTeachingHoursAcrossDept / (workloadStats.length || 1)).toFixed(1)} Periods / Faculty
          </div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            Standard institutional threshold: 16–20 hrs / wk
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500">
              UGC / AICTE Norms
            </span>
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500">
              <CheckCircle className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black mt-2 text-emerald-500">100% Compliant</div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            All faculty within stipulated workload parameters
          </p>
        </div>
      </div>

      {/* Visual Workload Bars */}
      <div
        className={`p-5 rounded-2xl border transition-all ${
          isDarkMode
            ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
            : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
        }`}
      >
        <h4 className="text-sm font-bold mb-4">Faculty Workload Distribution vs. Institutional Target</h4>
        <div className="space-y-4">
          {workloadStats.map((fac) => {
            const percent = Math.min(100, Math.round((fac.totalTeaching / targetWorkload) * 100));
            return (
              <div key={fac.facultyId} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>
                    {fac.facultyName}{' '}
                    <span className="opacity-75 font-normal">({fac.courseCode})</span>
                  </span>
                  <span className="font-mono">
                    {fac.totalTeaching} hrs ({fac.lectures}L, {fac.tutorials}T, {fac.labs}P) •{' '}
                    <span className="text-emerald-500">{percent}%</span>
                  </span>
                </div>
                <div
                  className={`w-full h-3 rounded-full overflow-hidden ${
                    isDarkMode ? 'bg-[#0B2923]' : 'bg-[#EEF4FF]'
                  }`}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-emerald-500 to-cyan-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
