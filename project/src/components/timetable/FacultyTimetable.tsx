import React from 'react';
import { User, Mail, MapPin, Briefcase, Award, Clock, ArrowRight } from 'lucide-react';
import {
  DAYS_LIST,
  TIMETABLE_PERIODS,
  COURSES_CATALOG,
  FACULTY_ROSTER,
} from '@/services/timetableService';
import type { FacultyProfileItem, WeeklySchedule, DayOfWeek } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface FacultyTimetableProps {
  schedule: WeeklySchedule;
  selectedFacultyId: string;
  onSelectFaculty: (facultyId: string) => void;
  onSlotClick: (day: DayOfWeek, periodIndex: number) => void;
}

export const FacultyTimetable: React.FC<FacultyTimetableProps> = ({
  schedule,
  selectedFacultyId,
  onSelectFaculty,
  onSlotClick,
}) => {
  const { isDarkMode } = useTheme();

  const selectedFaculty: FacultyProfileItem =
    FACULTY_ROSTER.find((f) => f.id === selectedFacultyId) || FACULTY_ROSTER[0];
  const primaryCourse = COURSES_CATALOG[selectedFaculty.courseKey];

  // Calculate teaching load for selected faculty
  let facLectures = 0;
  let facLabs = 0;
  let facTutorials = 0;

  DAYS_LIST.forEach((d) => {
    (schedule[d] || []).forEach((s) => {
      if (s.course === selectedFaculty.courseKey) {
        if (s.type === 'Lecture') facLectures++;
        else if (s.type === 'Lab') facLabs++;
        else if (s.type === 'Tutorial') facTutorials++;
      }
    });
  });

  const totalTeaching = facLectures + facLabs + facTutorials;

  return (
    <div className="space-y-6">
      {/* Faculty Selector Navigation Pills */}
      <div
        className={`p-3 rounded-2xl border flex flex-wrap items-center gap-2 transition-all ${
          isDarkMode
            ? 'bg-[#10372E]/90 border-[#2DD4BF]/20'
            : 'bg-white border-[#DBEAFE] shadow-sm'
        }`}
      >
        <span
          className={`text-[11px] font-bold uppercase tracking-wider mr-2 flex items-center gap-1.5 ${
            isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'
          }`}
        >
          <User className="w-3.5 h-3.5" /> Select Faculty:
        </span>
        {FACULTY_ROSTER.map((f) => {
          const isSelected = f.id === selectedFaculty.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onSelectFaculty(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                isSelected
                  ? isDarkMode
                    ? 'bg-[#10B981] text-[#061B18] shadow-md font-bold'
                    : 'bg-[#2563EB] text-white shadow-md font-bold'
                  : isDarkMode
                  ? 'bg-[#0B2923] text-[#A7C4B5] hover:text-white border border-[#2DD4BF]/20'
                  : 'bg-[#F8FAFF] text-[#64748B] hover:text-[#172554] border border-[#DBEAFE]'
              }`}
            >
              <span>{f.name}</span>
              <span className="text-[10px] opacity-75 font-mono">({f.courseKey})</span>
            </button>
          );
        })}
      </div>

      {/* Selected Faculty Profile Banner Strip */}
      <div
        className={`p-5 rounded-2xl border transition-all duration-200 ${
          isDarkMode
            ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4]'
            : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
        }`}
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/20">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
                FACULTY DOSSIER
              </span>
              <span className={`text-xs ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                {selectedFaculty.email}
              </span>
            </div>
            <h3 className="text-xl font-black mt-1">{selectedFaculty.name}</h3>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              {selectedFaculty.role}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`px-4 py-2 rounded-xl border text-right ${
                isDarkMode ? 'bg-[#0B2923] border-[#2DD4BF]/20' : 'bg-[#EEF4FF] border-[#DBEAFE]'
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                Weekly Workload
              </div>
              <div className="text-base font-black font-mono">
                {totalTeaching} Periods / Week
              </div>
            </div>
          </div>
        </div>

        {/* Profile Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 text-xs">
          <div>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Primary Course Assigned
            </span>
            <span className="font-bold text-indigo-500 text-sm mt-0.5 block">
              {primaryCourse.code}: {primaryCourse.name}
            </span>
          </div>

          <div>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Cabin & Lab Venue
            </span>
            <span className="font-semibold text-sm mt-0.5 block">
              {selectedFaculty.cabin}
            </span>
          </div>

          <div>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Teaching Distribution
            </span>
            <span className="font-mono font-bold text-emerald-500 text-sm mt-0.5 block">
              {facLectures} Lectures • {facTutorials} Tutorials • {facLabs} Labs
            </span>
          </div>

          <div>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Dedicated Office Hours
            </span>
            <span className="font-bold text-amber-500 text-sm mt-0.5 block">
              3 Hours / Week (Consultation)
            </span>
          </div>
        </div>
      </div>

      {/* 6-Day Individual Faculty Schedule Grid */}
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
              Teaching & Office Hours Schedule — {selectedFaculty.name}
            </h3>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Classroom lectures, lab sessions, student doubt-clearing consultation hours, and open research periods
            </p>
          </div>
          <span
            className={`text-xs font-mono font-bold px-3 py-1 rounded-xl border ${
              isDarkMode
                ? 'bg-[#061B18] border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-white border-[#DBEAFE] text-[#2563EB]'
            }`}
          >
            {primaryCourse.code} • {totalTeaching} Teaching Slots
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
            <tbody className={`divide-y ${isDarkMode ? 'divide-[#2DD4BF]/10' : 'divide-[#DBEAFE]'}`}>
              {DAYS_LIST.map((day) => {
                const slots = schedule[day] || [];
                const officePeriods = selectedFaculty.officeSlots[day] || [];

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
                        Teaching Log
                      </div>
                    </td>

                    {/* Periods 1 to 4 */}
                    {slots.slice(0, 4).map((slot, pIdx) => {
                      const isTeaching = slot.course === selectedFaculty.courseKey;
                      const isOffice = !isTeaching && officePeriods.includes(pIdx);

                      return (
                        <td key={pIdx} className="p-2 align-top border-r border-slate-200/10">
                          {isTeaching ? (
                            <button
                              type="button"
                              onClick={() => onSlotClick(day, pIdx)}
                              className={`w-full text-left p-2.5 rounded-xl border-2 transition-all flex flex-col justify-between min-h-[82px] shadow-sm ${
                                isDarkMode
                                  ? 'border-[#10B981] bg-[#0B2923] text-[#F0FDF4]'
                                  : 'border-[#2563EB] bg-[#EEF4FF] text-[#172554]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 w-full">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                                  {slot.type.toUpperCase()}
                                </span>
                                <span className="font-mono text-[10px] font-bold opacity-80">
                                  {slot.room}
                                </span>
                              </div>
                              <div className="font-bold text-xs mt-1.5">{primaryCourse.short}</div>
                              <div className="text-[10px] text-emerald-500 font-semibold mt-0.5">
                                CSE VII (Sec A)
                              </div>
                            </button>
                          ) : isOffice ? (
                            <div
                              className={`p-2.5 rounded-xl border flex flex-col justify-between min-h-[82px] ${
                                isDarkMode
                                  ? 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                                  : 'border-amber-200 bg-amber-50 text-amber-900'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-white">
                                  OFFICE HR
                                </span>
                                <span className="text-[10px] font-mono font-semibold">Cabin</span>
                              </div>
                              <div className="font-bold text-xs mt-1.5">Student Consultation</div>
                              <div className="text-[10px] opacity-75">Open Mentoring</div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onSlotClick(day, pIdx)}
                              className={`w-full text-left p-2.5 rounded-xl border border-dashed flex flex-col justify-center items-center min-h-[82px] transition-all ${
                                isDarkMode
                                  ? 'border-[#2DD4BF]/20 text-[#A7C4B5]/60 hover:border-[#2DD4BF]/50 hover:text-[#A7C4B5]'
                                  : 'border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-600'
                              }`}
                            >
                              <span className="text-[11px] font-medium">Research / Free</span>
                              <span className="text-[10px] opacity-60">Click to assign</span>
                            </button>
                          )}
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
                      const isTeaching = slot.course === selectedFaculty.courseKey;
                      const isOffice = !isTeaching && officePeriods.includes(pIdx);

                      return (
                        <td key={pIdx} className="p-2 align-top border-r border-slate-200/10">
                          {isTeaching ? (
                            <button
                              type="button"
                              onClick={() => onSlotClick(day, pIdx)}
                              className={`w-full text-left p-2.5 rounded-xl border-2 transition-all flex flex-col justify-between min-h-[82px] shadow-sm ${
                                isDarkMode
                                  ? 'border-[#10B981] bg-[#0B2923] text-[#F0FDF4]'
                                  : 'border-[#2563EB] bg-[#EEF4FF] text-[#172554]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 w-full">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-600 text-white">
                                  {slot.type.toUpperCase()}
                                </span>
                                <span className="font-mono text-[10px] font-bold opacity-80">
                                  {slot.room}
                                </span>
                              </div>
                              <div className="font-bold text-xs mt-1.5">{primaryCourse.short}</div>
                              <div className="text-[10px] text-emerald-500 font-semibold mt-0.5">
                                CSE VII (Sec A)
                              </div>
                            </button>
                          ) : isOffice ? (
                            <div
                              className={`p-2.5 rounded-xl border flex flex-col justify-between min-h-[82px] ${
                                isDarkMode
                                  ? 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                                  : 'border-amber-200 bg-amber-50 text-amber-900'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-white">
                                  OFFICE HR
                                </span>
                                <span className="text-[10px] font-mono font-semibold">Cabin</span>
                              </div>
                              <div className="font-bold text-xs mt-1.5">Student Consultation</div>
                              <div className="text-[10px] opacity-75">Open Mentoring</div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onSlotClick(day, pIdx)}
                              className={`w-full text-left p-2.5 rounded-xl border border-dashed flex flex-col justify-center items-center min-h-[82px] transition-all ${
                                isDarkMode
                                  ? 'border-[#2DD4BF]/20 text-[#A7C4B5]/60 hover:border-[#2DD4BF]/50 hover:text-[#A7C4B5]'
                                  : 'border-slate-300 text-slate-400 hover:border-slate-400 hover:text-slate-600'
                              }`}
                            >
                              <span className="text-[11px] font-medium">Research / Free</span>
                              <span className="text-[10px] opacity-60">Click to assign</span>
                            </button>
                          )}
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

      {/* All-Faculty Workload Summary Matrix */}
      <div
        className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-200 ${
          isDarkMode
            ? 'bg-[#10372E]/90 border-[#2DD4BF]/20'
            : 'bg-white border-[#DBEAFE]'
        }`}
      >
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isDarkMode ? 'bg-[#0B2923] border-[#2DD4BF]/20' : 'bg-[#EEF4FF] border-[#DBEAFE]'
          }`}
        >
          <div>
            <h3 className={`text-sm font-bold ${isDarkMode ? 'text-[#F0FDF4]' : 'text-[#172554]'}`}>
              Department Faculty Workload Summary Matrix
            </h3>
            <p className={`text-xs ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Click &quot;Inspect Schedule&quot; on any faculty row to view their individual timetable
            </p>
          </div>
          <span
            className={`font-mono text-xs font-semibold px-2.5 py-1 rounded-lg border ${
              isDarkMode
                ? 'bg-[#061B18] border-[#2DD4BF]/30 text-[#2DD4BF]'
                : 'bg-white border-[#DBEAFE] text-[#2563EB]'
            }`}
          >
            4 Active Faculty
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
                <th className="py-3 px-4">Faculty Name &amp; Designation</th>
                <th className="py-3 px-4">Assigned Course</th>
                <th className="py-3 px-4 text-center">Cabin / Venue</th>
                <th className="py-3 px-4 text-center">Lectures / Wk</th>
                <th className="py-3 px-4 text-center">Labs &amp; Tutorials</th>
                <th className="py-3 px-4 text-center">Office Hours</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-[#2DD4BF]/10' : 'divide-[#DBEAFE]'}`}>
              {FACULTY_ROSTER.map((f) => {
                const c = COURSES_CATALOG[f.courseKey];
                let lCnt = 0;
                let otherCnt = 0;

                DAYS_LIST.forEach((d) => {
                  (schedule[d] || []).forEach((s) => {
                    if (s.course === f.courseKey) {
                      if (s.type === 'Lecture') lCnt++;
                      else otherCnt++;
                    }
                  });
                });

                const isCurrent = f.id === selectedFaculty.id;

                return (
                  <tr
                    key={f.id}
                    className={`transition-all ${
                      isCurrent
                        ? isDarkMode
                          ? 'bg-[#0B2923]/90'
                          : 'bg-[#EEF4FF]/70'
                        : isDarkMode
                        ? 'hover:bg-[#0B2923]/40'
                        : 'hover:bg-[#F8FAFF]'
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className={`font-bold ${isDarkMode ? 'text-[#F0FDF4]' : 'text-[#172554]'}`}>
                        {f.name}
                      </div>
                      <div className={`text-[11px] ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                        {f.role}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white mr-1.5">
                        {c.code}
                      </span>
                      <span className={`font-semibold ${isDarkMode ? 'text-[#F0FDF4]' : 'text-[#172554]'}`}>
                        {c.short}
                      </span>
                    </td>

                    <td className={`py-3.5 px-4 text-center font-mono ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                      {f.cabin}
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-indigo-500">
                      {lCnt} hrs
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-500">
                      {otherCnt} hrs
                    </td>

                    <td className="py-3.5 px-4 text-center font-mono text-amber-500 font-semibold">
                      3 hrs / wk
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectFaculty(f.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-all ${
                          isCurrent
                            ? isDarkMode
                              ? 'bg-[#10B981] text-[#061B18] font-bold'
                              : 'bg-[#2563EB] text-white font-bold'
                            : isDarkMode
                            ? 'bg-[#0B2923] text-[#A7C4B5] hover:text-white border border-[#2DD4BF]/20'
                            : 'bg-[#EEF4FF] text-[#2563EB] hover:bg-[#DBEAFE]'
                        }`}
                      >
                        <span>{isCurrent ? 'Viewing' : 'Inspect'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
