import React from 'react';
import { Filter, Calendar, BookOpen, RotateCcw } from 'lucide-react';
import { DAYS_LIST, COURSES_CATALOG } from '@/services/timetableService';
import type { DayOfWeek } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface TimetableFiltersProps {
  selectedDay: DayOfWeek | 'ALL';
  onSelectDay: (day: DayOfWeek | 'ALL') => void;
  highlightCourse: string;
  onHighlightCourse: (courseKey: string) => void;
  mode: 'student' | 'faculty' | 'both';
  onModeChange: (mode: 'student' | 'faculty' | 'both') => void;
}

export const TimetableFilters: React.FC<TimetableFiltersProps> = ({
  selectedDay,
  onSelectDay,
  highlightCourse,
  onHighlightCourse,
  mode,
  onModeChange,
}) => {
  const { isDarkMode } = useTheme();

  return (
    <div
      className={`rounded-2xl border p-4 mb-6 transition-all duration-200 ${
        isDarkMode
          ? 'bg-[#10372E]/90 border-[#2DD4BF]/20 text-[#F0FDF4] shadow-lg shadow-black/20'
          : 'bg-white border-[#DBEAFE] text-[#172554] shadow-sm'
      }`}
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Left: View Mode Tabs */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center p-1 rounded-xl border ${
              isDarkMode
                ? 'bg-[#0B2923] border-[#2DD4BF]/20'
                : 'bg-[#EEF4FF] border-[#DBEAFE]'
            }`}
          >
            <button
              type="button"
              onClick={() => onModeChange('student')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'student'
                  ? isDarkMode
                    ? 'bg-[#10B981] text-[#061B18] shadow-sm font-bold'
                    : 'bg-[#2563EB] text-white shadow-sm font-bold'
                  : isDarkMode
                  ? 'text-[#A7C4B5] hover:text-white'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              Student View
            </button>
            <button
              type="button"
              onClick={() => onModeChange('faculty')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'faculty'
                  ? isDarkMode
                    ? 'bg-[#10B981] text-[#061B18] shadow-sm font-bold'
                    : 'bg-[#2563EB] text-white shadow-sm font-bold'
                  : isDarkMode
                  ? 'text-[#A7C4B5] hover:text-white'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              Faculty Workload View
            </button>
            <button
              type="button"
              onClick={() => onModeChange('both')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                mode === 'both'
                  ? isDarkMode
                    ? 'bg-[#10B981] text-[#061B18] shadow-sm font-bold'
                    : 'bg-[#2563EB] text-white shadow-sm font-bold'
                  : isDarkMode
                  ? 'text-[#A7C4B5] hover:text-white'
                  : 'text-[#64748B] hover:text-[#172554]'
              }`}
            >
              Master Combined
            </button>
          </div>
        </div>

        {/* Right: Day and Course Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Day selection */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider mr-1 hidden sm:inline-flex items-center gap-1 ${
                isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Day:
            </span>
            <button
              type="button"
              onClick={() => onSelectDay('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedDay === 'ALL'
                  ? isDarkMode
                    ? 'bg-[#10B981] text-[#061B18]'
                    : 'bg-[#2563EB] text-white'
                  : isDarkMode
                  ? 'bg-[#0B2923] text-[#A7C4B5] hover:text-white border border-[#2DD4BF]/20'
                  : 'bg-[#F8FAFF] text-[#64748B] hover:text-[#172554] border border-[#DBEAFE]'
              }`}
            >
              All Days
            </button>
            {DAYS_LIST.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => onSelectDay(day)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  selectedDay === day
                    ? isDarkMode
                      ? 'bg-[#10B981] text-[#061B18]'
                      : 'bg-[#2563EB] text-white'
                    : isDarkMode
                    ? 'bg-[#0B2923] text-[#A7C4B5] hover:text-white border border-[#2DD4BF]/20'
                    : 'bg-[#F8FAFF] text-[#64748B] hover:text-[#172554] border border-[#DBEAFE]'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          {/* Subject Filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                aria-label="Filter schedule by subject"
                value={highlightCourse}
                onChange={(e) => onHighlightCourse(e.target.value)}
                className={`text-xs rounded-xl px-3 py-1.5 font-medium border transition-all ${
                  isDarkMode
                    ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4] focus:border-[#10B981]'
                    : 'bg-white border-[#DBEAFE] text-[#172554] focus:border-[#2563EB]'
                }`}
              >
                <option value="ALL">All Subjects</option>
                {Object.entries(COURSES_CATALOG)
                  .filter(([key]) => key !== 'FREE')
                  .map(([key, c]) => (
                    <option key={key} value={key}>
                      {c.code}: {c.short}
                    </option>
                  ))}
              </select>
            </div>

            {highlightCourse !== 'ALL' && (
              <button
                type="button"
                onClick={() => onHighlightCourse('ALL')}
                title="Clear subject filter"
                className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-all ${
                  isDarkMode
                    ? 'border-[#2DD4BF]/30 text-[#2DD4BF] hover:bg-[#2DD4BF]/10'
                    : 'border-[#DBEAFE] text-[#2563EB] hover:bg-[#EEF4FF]'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
