import React from 'react';
import { Clock, BookOpen, Layers, MapPin, Sparkles, UserCheck } from 'lucide-react';
import {
  DAYS_LIST,
  TIMETABLE_PERIODS,
  COURSES_CATALOG,
  timetableService,
} from '@/services/timetableService';
import type { DayOfWeek, WeeklySchedule } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface StudentTimetableProps {
  schedule: WeeklySchedule;
  selectedDay: DayOfWeek | 'ALL';
  highlightCourse: string;
  onSlotClick: (day: DayOfWeek, periodIndex: number) => void;
  canEdit?: boolean;
}

export const StudentTimetable: React.FC<StudentTimetableProps> = ({
  schedule,
  selectedDay,
  highlightCourse,
  onSlotClick,
  canEdit = true,
}) => {
  const { isDarkMode } = useTheme();

  const stats = timetableService.calculateStudentStats(schedule);
  const visibleDays = selectedDay === 'ALL' ? DAYS_LIST : [selectedDay];

  return (
    <div className="space-y-6">
      {/* KPI & Metric Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Active Classes */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDarkMode ? 'text-[#2DD4BF]' : 'text-[#2563EB]'}`}>
              Weekly Class Hours
            </span>
            <span className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-[#2DD4BF]/10 text-[#2DD4BF]' : 'bg-[#EEF4FF] text-[#2563EB]'}`}>
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black mt-2">{stats.activeClasses} Hours / Week</div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            Continuous 6-day academic schedule (Mon–Sat)
          </p>
        </div>

        {/* L-T-P Distribution */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDarkMode ? 'text-[#A3E635]' : 'text-emerald-600'}`}>
              L - T - P Breakdown
            </span>
            <span className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-[#A3E635]/10 text-[#A3E635]' : 'bg-emerald-50 text-emerald-600'}`}>
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black mt-2 font-mono text-emerald-500">
            {stats.lectures}L • {stats.tutorials}T • {stats.labs}P
          </div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            Lectures, Problem Tutorials & Hands-on Labs
          </p>
        </div>

        {/* Section & Semester */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[10px] font-extrabold uppercase tracking-widest ${isDarkMode ? 'text-[#2DD4BF]' : 'text-purple-600'}`}>
              Target Cohort
            </span>
            <span className={`p-1.5 rounded-lg ${isDarkMode ? 'bg-[#2DD4BF]/10 text-[#2DD4BF]' : 'bg-purple-50 text-purple-600'}`}>
              <UserCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="text-2xl font-black mt-2">B.Tech CSE - 7A</div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            Semester VII • Academic Term 2025–2026
          </p>
        </div>

        {/* Sync Status */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode
              ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
              : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500">
              Roster State
            </span>
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <div className="text-2xl font-black mt-2 text-emerald-500">Published & Live</div>
          <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
            Synced with Dean Academics Office
          </p>
        </div>
      </div>

      {/* 6-Day Master Timetable Grid */}
      <div
        className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-200 ${
          isDarkMode
            ? 'bg-[#10372E]/90 border-[#2DD4BF]/20'
            : 'bg-white border-[#DBEAFE]'
        }`}
      >
        <div
          className={`px-6 py-4 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
            isDarkMode ? 'bg-[#0B2923] border-[#2DD4BF]/20' : 'bg-[#EEF4FF] border-[#DBEAFE]'
          }`}
        >
          <div>
            <h3 className={`text-base font-bold ${isDarkMode ? 'text-[#F0FDF4]' : 'text-[#172554]'}`}>
              Class Timetable Schedule (B.Tech CSE - VII Semester)
            </h3>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Click any schedule block to customize course, session type, or classroom venue
            </p>
          </div>
          <span
            className={`text-xs font-mono font-bold px-3 py-1 rounded-xl border ${
              isDarkMode
                ? 'bg-[#061B18] border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-white border-[#DBEAFE] text-[#2563EB]'
            }`}
          >
            6 Days • 7 Periods / Day
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className={`border-b text-[11px] font-bold uppercase tracking-wider ${
                  isDarkMode
                    ? 'bg-[#061B18]/60 border-[#2DD4BF]/20 text-[#A7C4B5]'
                    : 'bg-[#F8FAFF] border-[#DBEAFE] text-[#64748B]'
                }`}
              >
                <th className="py-3.5 px-4 min-w-[120px]">Day / Period</th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P1<br /><span className="text-[10px] font-normal">09:00–09:55</span></th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P2<br /><span className="text-[10px] font-normal">09:55–10:50</span></th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P3<br /><span className="text-[10px] font-normal">11:05–12:00</span></th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P4<br /><span className="text-[10px] font-normal">12:00–12:55</span></th>
                <th className="py-3.5 px-2 text-center min-w-[70px] bg-slate-500/10">Lunch Break<br /><span className="text-[10px] font-normal">12:55–01:45</span></th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P5<br /><span className="text-[10px] font-normal">01:45–02:40</span></th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P6<br /><span className="text-[10px] font-normal">02:40–03:35</span></th>
                <th className="py-3.5 px-2.5 text-center min-w-[130px]">P7<br /><span className="text-[10px] font-normal">03:35–04:30</span></th>
              </tr>
            </thead>
            <tbody
              className={`divide-y ${
                isDarkMode ? 'divide-[#2DD4BF]/10' : 'divide-[#DBEAFE]'
              }`}
            >
              {visibleDays.map((day) => {
                const slots = schedule[day] || [];
                return (
                  <tr
                    key={day}
                    className={`transition-all ${
                      isDarkMode ? 'hover:bg-[#0B2923]/60' : 'hover:bg-[#F8FAFF]'
                    }`}
                  >
                    {/* Day Column */}
                    <td
                      className={`py-3.5 px-4 font-extrabold border-r ${
                        isDarkMode
                          ? 'border-[#2DD4BF]/10 bg-[#061B18]/30 text-[#F0FDF4]'
                          : 'border-[#DBEAFE] bg-[#F8FAFF] text-[#172554]'
                      }`}
                    >
                      <div className="text-sm">{day}</div>
                      <div className={`text-[10px] font-normal ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                        7 Sessions
                      </div>
                    </td>

                    {/* Periods 1 to 4 */}
                    {slots.slice(0, 4).map((slot, pIdx) => {
                      const course = COURSES_CATALOG[slot.course] || COURSES_CATALOG.FREE;
                      const isDimmed = highlightCourse !== 'ALL' && slot.course !== highlightCourse;
                      const isFree = slot.course === 'FREE';

                      return (
                        <td key={pIdx} className="p-2 align-top border-r border-slate-200/10">
                          <button
                            type="button"
                            onClick={() => onSlotClick(day, pIdx)}
                            className={`w-full text-left p-2.5 rounded-xl border transition-all duration-200 flex flex-col justify-between min-h-[86px] ${
                              isDimmed ? 'opacity-25' : 'hover:scale-[1.02] shadow-sm'
                            } ${
                              isFree
                                ? isDarkMode
                                  ? 'bg-[#0B2923]/50 border-dashed border-[#2DD4BF]/20 text-[#A7C4B5]'
                                  : 'bg-slate-50 border-dashed border-slate-300 text-slate-500'
                                : isDarkMode
                                ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                                : 'bg-white border-[#DBEAFE] text-[#172554]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 w-full">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  slot.type === 'Lab'
                                    ? 'bg-cyan-600 text-white'
                                    : slot.type === 'Tutorial'
                                    ? 'bg-amber-600 text-white'
                                    : isFree
                                    ? 'bg-slate-500/20 text-slate-400'
                                    : 'bg-indigo-600 text-white'
                                }`}
                              >
                                {slot.type.slice(0, 3).toUpperCase()}
                              </span>
                              <span className="font-mono text-[10px] opacity-75 font-semibold">
                                {slot.room}
                              </span>
                            </div>

                            <div className="font-bold text-xs mt-1.5 leading-snug">
                              {course.short}
                            </div>

                            <div
                              className={`text-[10px] truncate mt-1 ${
                                isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'
                              }`}
                            >
                              {course.facultyName}
                            </div>
                          </button>
                        </td>
                      );
                    })}

                    {/* Lunch Break Column */}
                    <td
                      className={`p-1.5 text-center align-middle border-r ${
                        isDarkMode
                          ? 'bg-[#061B18]/40 border-[#2DD4BF]/10 text-[#A7C4B5]'
                          : 'bg-slate-100/70 border-[#DBEAFE] text-slate-500'
                      }`}
                    >
                      <div className="text-[10px] font-extrabold uppercase tracking-widest [writing-mode:vertical-lr] rotate-180 mx-auto py-2">
                        Lunch Break
                      </div>
                    </td>

                    {/* Periods 5 to 7 */}
                    {slots.slice(4, 7).map((slot, pIdxOffset) => {
                      const pIdx = pIdxOffset + 4;
                      const course = COURSES_CATALOG[slot.course] || COURSES_CATALOG.FREE;
                      const isDimmed = highlightCourse !== 'ALL' && slot.course !== highlightCourse;
                      const isFree = slot.course === 'FREE';

                      return (
                        <td key={pIdx} className="p-2 align-top border-r border-slate-200/10">
                          <button
                            type="button"
                            onClick={() => onSlotClick(day, pIdx)}
                            className={`w-full text-left p-2.5 rounded-xl border transition-all duration-200 flex flex-col justify-between min-h-[86px] ${
                              isDimmed ? 'opacity-25' : 'hover:scale-[1.02] shadow-sm'
                            } ${
                              isFree
                                ? isDarkMode
                                  ? 'bg-[#0B2923]/50 border-dashed border-[#2DD4BF]/20 text-[#A7C4B5]'
                                  : 'bg-slate-50 border-dashed border-slate-300 text-slate-500'
                                : isDarkMode
                                ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                                : 'bg-white border-[#DBEAFE] text-[#172554]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 w-full">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  slot.type === 'Lab'
                                    ? 'bg-cyan-600 text-white'
                                    : slot.type === 'Tutorial'
                                    ? 'bg-amber-600 text-white'
                                    : isFree
                                    ? 'bg-slate-500/20 text-slate-400'
                                    : 'bg-indigo-600 text-white'
                                }`}
                              >
                                {slot.type.slice(0, 3).toUpperCase()}
                              </span>
                              <span className="font-mono text-[10px] opacity-75 font-semibold">
                                {slot.room}
                              </span>
                            </div>

                            <div className="font-bold text-xs mt-1.5 leading-snug">
                              {course.short}
                            </div>

                            <div
                              className={`text-[10px] truncate mt-1 ${
                                isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'
                              }`}
                            >
                              {course.facultyName}
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Course Directory Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className={`text-sm font-bold ${isDarkMode ? 'text-[#F0FDF4]' : 'text-[#172554]'}`}>
              Registered Courses Directory (Semester VII Core Modules)
            </h4>
            <p className={`text-xs ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Weekly contact hours, faculty coordinators, and allotted laboratory infrastructure
            </p>
          </div>
          <span
            className={`text-xs font-mono font-semibold px-2.5 py-1 rounded-lg border ${
              isDarkMode
                ? 'bg-[#0B2923] border-[#2DD4BF]/20 text-[#2DD4BF]'
                : 'bg-[#EEF4FF] border-[#DBEAFE] text-[#2563EB]'
            }`}
          >
            4 Core Courses
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['QC', 'AVR', 'RL', 'DCO'] as const).map((key) => {
            const c = COURSES_CATALOG[key];
            let countL = 0;
            let countT = 0;
            let countP = 0;

            DAYS_LIST.forEach((d) => {
              (schedule[d] || []).forEach((s) => {
                if (s.course === key) {
                  if (s.type === 'Lecture') countL++;
                  else if (s.type === 'Tutorial') countT++;
                  else if (s.type === 'Lab') countP++;
                }
              });
            });

            const total = countL + countT + countP;

            return (
              <div
                key={key}
                className={`p-4 rounded-2xl border flex flex-col justify-between transition-all duration-200 ${
                  isDarkMode
                    ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4] hover:border-[#2DD4BF]/40'
                    : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm hover:border-[#2563EB]/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white">
                      {c.code}
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-500">
                      {total} hrs / wk
                    </span>
                  </div>
                  <h5 className="font-bold text-xs mt-3 leading-snug">{c.name}</h5>
                  <p className={`text-xs mt-1 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                    {c.facultyName}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-mono font-semibold ${
                    isDarkMode ? 'border-[#2DD4BF]/10 text-[#A7C4B5]' : 'border-[#DBEAFE] text-[#64748B]'
                  }`}
                >
                  <span className="text-emerald-500">{countL}L</span>
                  <span className="text-amber-500">{countT}T</span>
                  <span className="text-cyan-500">{countP}P</span>
                  <span className="opacity-90">{c.defaultRoom}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
