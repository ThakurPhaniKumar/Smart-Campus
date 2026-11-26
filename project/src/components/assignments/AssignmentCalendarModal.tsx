import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  FileText,
  Award,
} from 'lucide-react';
import { assignmentService } from '@/services/assignmentService';
import type { AssignmentCalendarEvent } from '@/types/assignment.types';

interface AssignmentCalendarModalProps {
  role: 'student' | 'faculty' | 'admin';
  userId?: string;
  onClose: () => void;
  onSelectAssignment?: (assignmentId: string) => void;
}

export const AssignmentCalendarModal: React.FC<AssignmentCalendarModalProps> = ({
  role,
  userId,
  onClose,
  onSelectAssignment,
}) => {
  const [events, setEvents] = useState<AssignmentCalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'agenda'>('month');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadEvents = async () => {
      setIsLoading(true);
      try {
        const evs = await assignmentService.getCalendarEvents(role, userId);
        setEvents(evs);
      } finally {
        setIsLoading(false);
      }
    };
    loadEvents();
  }, [role, userId]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#061B18] border border-emerald-500/30 rounded-2xl shadow-2xl overflow-hidden my-8 text-slate-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-950/60 via-[#072520] to-[#061B18]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">Assignment Academic Calendar</h2>
              <p className="text-xs text-slate-400 font-mono">
                Coursework Deadlines, Submissions & Evaluation Milestones
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl bg-[#04140F] p-1 border border-emerald-500/30 text-xs">
              <button
                type="button"
                onClick={() => setCalendarView('month')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  calendarView === 'month' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setCalendarView('agenda')}
                className={`px-3 py-1 rounded-lg font-bold transition-all ${
                  calendarView === 'agenda' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Agenda
              </button>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-emerald-500/20 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Calendar Nav Bar */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-emerald-500/15 bg-emerald-950/20 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-emerald-500/20 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold text-sm text-emerald-300">
              {monthNames[month]} {year}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-emerald-500/20 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-rose-300">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Deadline
            </span>
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Submitted
            </span>
            <span className="flex items-center gap-1.5 text-teal-300">
              <span className="w-2 h-2 rounded-full bg-teal-500" /> Evaluated
            </span>
          </div>
        </div>

        {/* View Mode: Month Grid */}
        {calendarView === 'month' && (
          <div className="p-6 overflow-y-auto flex-1">
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-slate-400">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div key={`empty-${i}`} className="h-24 rounded-xl bg-emerald-950/5 border border-transparent" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dateIsoPrefix = `${year}-${(month + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
                const dayEvents = events.filter((e) => e.date.startsWith(dateIsoPrefix));
                const isToday =
                  new Date().getDate() === dayNum &&
                  new Date().getMonth() === month &&
                  new Date().getFullYear() === year;

                return (
                  <div
                    key={dayNum}
                    className={`h-24 p-2 rounded-xl border flex flex-col justify-between transition-colors overflow-hidden ${
                      isToday
                        ? 'border-emerald-400 bg-emerald-950/30'
                        : 'border-emerald-500/15 bg-[#04140F]/60 hover:border-emerald-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${isToday ? 'text-emerald-400 font-black' : 'text-slate-400'}`}>
                        {dayNum}
                      </span>
                      {dayEvents.length > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      )}
                    </div>

                    <div className="space-y-1 overflow-y-auto custom-scrollbar-slim">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          onClick={() => onSelectAssignment && onSelectAssignment(ev.assignmentId)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold truncate cursor-pointer transition-transform hover:scale-105 ${
                            ev.type === 'deadline'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : ev.type === 'submitted'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                          }`}
                          title={ev.title}
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <p className="text-[9px] text-slate-400 font-mono">+{dayEvents.length - 2} more</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* View Mode: Agenda List */}
        {calendarView === 'agenda' && (
          <div className="p-6 overflow-y-auto flex-1 space-y-3">
            {events.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                No assignment events scheduled.
              </div>
            ) : (
              events
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                .map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => onSelectAssignment && onSelectAssignment(ev.assignmentId)}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[#04140F] border border-emerald-500/20 hover:border-emerald-500/40 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        ev.type === 'deadline'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : ev.type === 'submitted'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                      }`}>
                        {ev.type === 'deadline' ? <Clock className="w-4 h-4" /> : ev.type === 'submitted' ? <CheckCircle2 className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                            {ev.subjectCode}
                          </span>
                          <span className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                            {ev.title}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {new Date(ev.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-bold text-slate-300">
                      {ev.maxMarks} Pts
                    </span>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
