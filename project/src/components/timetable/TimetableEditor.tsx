import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, BookOpen, MapPin, Layers, Save } from 'lucide-react';
import {
  DAYS_LIST,
  TIMETABLE_PERIODS,
  COURSES_CATALOG,
  timetableService,
} from '@/services/timetableService';
import { TimetableConflictChecker } from './TimetableConflictChecker';
import type { DayOfWeek, SessionType, WeeklySchedule, TimetableConflict } from '@/types/timetable';
import { useTheme } from '@/context/ThemeContext';

interface TimetableEditorProps {
  isOpen: boolean;
  onClose: () => void;
  day: DayOfWeek;
  periodIndex: number;
  currentCourse: string;
  currentType: SessionType;
  currentRoom: string;
  schedule: WeeklySchedule;
  onSave: (day: DayOfWeek, periodIndex: number, slot: { course: string; type: SessionType; room: string }) => void;
}

export const TimetableEditor: React.FC<TimetableEditorProps> = ({
  isOpen,
  onClose,
  day: initialDay,
  periodIndex: initialPeriod,
  currentCourse: initialCourse,
  currentType: initialType,
  currentRoom: initialRoom,
  schedule,
  onSave,
}) => {
  const { isDarkMode } = useTheme();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(initialDay);
  const [selectedPeriod, setSelectedPeriod] = useState<number>(initialPeriod);
  const [courseKey, setCourseKey] = useState<string>(initialCourse);
  const [sessionType, setSessionType] = useState<SessionType>(initialType);
  const [room, setRoom] = useState<string>(initialRoom);
  const [conflict, setConflict] = useState<TimetableConflict | null>(null);

  useEffect(() => {
    setSelectedDay(initialDay);
    setSelectedPeriod(initialPeriod);
    setCourseKey(initialCourse);
    setSessionType(initialType);
    setRoom(initialRoom || COURSES_CATALOG[initialCourse]?.defaultRoom || 'LH-302');
  }, [initialDay, initialPeriod, initialCourse, initialType, initialRoom, isOpen]);

  // Run conflict check whenever inputs change
  useEffect(() => {
    if (!isOpen) return;
    const c = timetableService.checkConflict(schedule, selectedDay, selectedPeriod, courseKey, room);
    setConflict(c);
  }, [selectedDay, selectedPeriod, courseKey, room, schedule, isOpen]);

  if (!isOpen) return null;

  const handleCourseChange = (newKey: string) => {
    setCourseKey(newKey);
    const c = COURSES_CATALOG[newKey];
    if (c) {
      setRoom(c.defaultRoom);
      if (newKey === 'FREE') {
        setSessionType('Seminar');
      } else if (sessionType === 'Seminar') {
        setSessionType('Lecture');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(selectedDay, selectedPeriod, {
      course: courseKey,
      type: sessionType,
      room: room.trim() || 'LH-302',
    });
    onClose();
  };

  const periodTiming = TIMETABLE_PERIODS[selectedPeriod]?.displayTime || '';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all duration-200 ${
          isDarkMode
            ? 'bg-[#10372E] border-[#2DD4BF]/30 text-[#F0FDF4]'
            : 'bg-white border-[#DBEAFE] text-[#172554]'
        }`}
      >
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between border-b ${
            isDarkMode ? 'bg-[#0B2923] border-[#2DD4BF]/20' : 'bg-[#EEF4FF] border-[#DBEAFE]'
          }`}
        >
          <div>
            <span
              className={`text-[10px] font-extrabold uppercase tracking-widest block ${
                isDarkMode ? 'text-[#2DD4BF]' : 'text-[#2563EB]'
              }`}
            >
              Academic Master Scheduler
            </span>
            <h3 className="text-base font-bold mt-0.5">
              Customize Period Slot — {selectedDay} • P{selectedPeriod + 1}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-1.5 rounded-xl border transition-all ${
              isDarkMode
                ? 'border-[#2DD4BF]/20 text-[#A7C4B5] hover:text-white hover:bg-[#10372E]'
                : 'border-[#DBEAFE] text-[#64748B] hover:text-[#172554] hover:bg-white'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Day & Period Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                Day of Week
              </label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value as DayOfWeek)}
                className={`w-full rounded-xl border px-3 py-2 text-xs font-medium ${
                  isDarkMode
                    ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                    : 'bg-white border-[#DBEAFE] text-[#172554]'
                }`}
              >
                {DAYS_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-500" />
                Period Slot
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                className={`w-full rounded-xl border px-3 py-2 text-xs font-medium ${
                  isDarkMode
                    ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                    : 'bg-white border-[#DBEAFE] text-[#172554]'
                }`}
              >
                {TIMETABLE_PERIODS.map((p) => (
                  <option key={p.index} value={p.index}>
                    Period {p.periodNumber} ({p.displayTime})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Course Selection */}
          <div>
            <label className="block text-xs font-bold mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              Subject & Assigned Faculty
            </label>
            <select
              value={courseKey}
              onChange={(e) => handleCourseChange(e.target.value)}
              className={`w-full rounded-xl border px-3 py-2 text-xs font-medium ${
                isDarkMode
                  ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                  : 'bg-white border-[#DBEAFE] text-[#172554]'
              }`}
            >
              {Object.entries(COURSES_CATALOG).map(([key, c]) => (
                <option key={key} value={key}>
                  {c.code} — {c.name} ({c.facultyName})
                </option>
              ))}
            </select>
          </div>

          {/* Session Type & Room */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-500" />
                Session Classification
              </label>
              <select
                value={sessionType}
                onChange={(e) => setSessionType(e.target.value as SessionType)}
                className={`w-full rounded-xl border px-3 py-2 text-xs font-medium ${
                  isDarkMode
                    ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                    : 'bg-white border-[#DBEAFE] text-[#172554]'
                }`}
              >
                <option value="Lecture">Lecture (L)</option>
                <option value="Lab">Practical Lab (P)</option>
                <option value="Tutorial">Tutorial (T)</option>
                <option value="Seminar">Project / Seminar</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                Classroom / Lab Venue
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. LH-302, Quantum-Lab 1"
                className={`w-full rounded-xl border px-3 py-2 text-xs font-mono font-medium ${
                  isDarkMode
                    ? 'bg-[#0B2923] border-[#2DD4BF]/30 text-[#F0FDF4]'
                    : 'bg-white border-[#DBEAFE] text-[#172554]'
                }`}
              />
            </div>
          </div>

          {/* Real-time Conflict Validation */}
          <div className="pt-2">
            <TimetableConflictChecker conflict={conflict} />
          </div>

          {/* Footer Action Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200/20">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                isDarkMode
                  ? 'border-[#2DD4BF]/20 text-[#A7C4B5] hover:bg-[#0B2923]'
                  : 'border-[#DBEAFE] text-[#64748B] hover:bg-[#EEF4FF]'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={conflict?.severity === 'error'}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md ${
                conflict?.severity === 'error'
                  ? 'opacity-40 cursor-not-allowed bg-slate-400 text-white'
                  : isDarkMode
                  ? 'bg-[#10B981] hover:bg-[#10B981]/90 text-[#061B18] font-bold'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              Save & Sync Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
