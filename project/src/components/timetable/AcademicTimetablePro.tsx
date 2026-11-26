import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Plus,
  RotateCcw,
  Globe,
  Lock,
  Sparkles,
  Layers,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import {
  timetableService,
  COURSES_CATALOG,
  FACULTY_ROSTER,
} from '@/services/timetableService';
import type {
  DayOfWeek,
  SessionType,
  WeeklySchedule,
  TimetableMetadata,
} from '@/types/timetable';
import { TimetableFilters } from './TimetableFilters';
import { TimetableExport } from './TimetableExport';
import { StudentTimetable } from './StudentTimetable';
import { FacultyTimetable } from './FacultyTimetable';
import { FacultyWorkload } from './FacultyWorkload';
import { TimetableEditor } from './TimetableEditor';

export const AcademicTimetablePro: React.FC = () => {
  const { profile } = useAuth();
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  const isAdmin = profile?.role === 'admin';
  const isFaculty = profile?.role === 'faculty';
  const isStudent = profile?.role === 'student' || (!isAdmin && !isFaculty);

  // Default mode: Students start on 'student', Faculty on 'faculty', Admin on 'both'
  const [viewMode, setViewMode] = useState<'student' | 'faculty' | 'both'>(
    isFaculty ? 'faculty' : isStudent ? 'student' : 'both'
  );
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'ALL'>('ALL');
  const [highlightCourse, setHighlightCourse] = useState<string>('ALL');
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('FAC-1');

  // Master schedule state
  const [schedule, setSchedule] = useState<WeeklySchedule>(() => {
    try {
      const stored = localStorage.getItem('smart_campus_master_timetable_v2');
      if (stored) return JSON.parse(stored);
    } catch {
      // Fallback to default schedule on corrupt storage
    }
    return {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
    };
  });

  const [metadata, setMetadata] = useState<TimetableMetadata>({
    academicYear: '2025-2026',
    semester: 'Semester VII (B.Tech CSE)',
    section: 'Section A',
    program: 'Computer Science & Engineering',
    isPublished: true,
    lastUpdated: new Date().toISOString(),
    updatedBy: 'Academic Registrar',
  });

  const [isLoading, setIsLoading] = useState(true);

  // Slot editor modal state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editDay, setEditDay] = useState<DayOfWeek>('Monday');
  const [editPeriod, setEditPeriod] = useState<number>(0);
  const [editCourse, setEditCourse] = useState<string>('QC');
  const [editType, setEditType] = useState<SessionType>('Lecture');
  const [editRoom, setEditRoom] = useState<string>('LH-302');

  // Reset confirmation modal state
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Load initial data
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setIsLoading(true);
      try {
        const { schedule: loadedSchedule, metadata: loadedMeta } = await timetableService.getSchedule();
        if (isMounted) {
          setSchedule(loadedSchedule);
          setMetadata(loadedMeta);
        }
      } catch (err) {
        console.error('Failed to load timetable:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadData();

    // Subscribe to realtime changes
    const unsubscribe = timetableService.subscribeToChanges(() => {
      loadData();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Open slot editor
  const handleOpenSlot = (day: DayOfWeek, periodIndex: number) => {
    const slot = schedule[day]?.[periodIndex];
    if (slot) {
      setEditDay(day);
      setEditPeriod(periodIndex);
      setEditCourse(slot.course);
      setEditType(slot.type);
      setEditRoom(slot.room);
    } else {
      setEditDay(day);
      setEditPeriod(periodIndex);
      setEditCourse('QC');
      setEditType('Lecture');
      setEditRoom('LH-302');
    }
    setIsEditorOpen(true);
  };

  // Save slot changes
  const handleSaveSlot = async (
    day: DayOfWeek,
    periodIndex: number,
    slotData: { course: string; type: SessionType; room: string }
  ) => {
    const res = await timetableService.updateSlot(schedule, day, periodIndex, slotData);
    if (!res.success) {
      notify(`⚠️ Conflict: ${res.error}`);
      return;
    }

    setSchedule(res.schedule);
    notify(`✅ Slot updated: ${slotData.course} on ${day} Period ${periodIndex + 1}`);
  };

  // Reset schedule
  const handleConfirmReset = async () => {
    const fresh = await timetableService.resetSchedule();
    setSchedule(fresh);
    setIsResetConfirmOpen(false);
    notify('🔄 Timetable reset to approved institutional default.');
  };

  // Toggle publish
  const handleTogglePublish = async () => {
    const nextStatus = await timetableService.togglePublish(metadata.isPublished);
    setMetadata((prev) => ({ ...prev, isPublished: nextStatus }));
    notify(
      nextStatus
        ? '📢 Timetable published and visible to all students.'
        : '🔒 Timetable unpublished (Draft mode).'
    );
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Hero Header */}
      <div
        className={`p-6 rounded-3xl border shadow-lg relative overflow-hidden transition-all duration-300 ${
          isDarkMode
            ? 'bg-gradient-to-br from-[#061B18] via-[#0B2923] to-[#10372E] border-[#2DD4BF]/25 text-[#F0FDF4]'
            : 'bg-gradient-to-br from-[#FFFFFF] via-[#EEF4FF] to-[#DBEAFE] border-[#DBEAFE] text-[#172554]'
        }`}
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                  isDarkMode
                    ? 'bg-[#10B981]/20 border-[#10B981]/40 text-[#10B981]'
                    : 'bg-[#2563EB]/10 border-[#2563EB]/30 text-[#2563EB]'
                }`}
              >
                Academic Timetable Pro
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                  metadata.isPublished
                    ? isDarkMode
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-400'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-700'
                    : isDarkMode
                    ? 'bg-amber-950/50 border-amber-500/40 text-amber-400'
                    : 'bg-amber-50 border-amber-300 text-amber-700'
                }`}
              >
                {metadata.isPublished ? '● Published & Active' : '○ Draft Mode'}
              </span>
              <span className={`text-xs font-mono opacity-75 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                {metadata.academicYear} • {metadata.semester}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Student &amp; Faculty Master Scheduler
            </h1>
            <p className={`text-xs sm:text-sm mt-1 max-w-2xl ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
              Comprehensive 6-day academic timetable with 7 daily periods, lecture/tutorial/lab classifications,
              faculty workload analytics, and real-time conflict prevention.
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <TimetableExport schedule={schedule} />

            {/* Admin or Faculty Controls */}
            {(isAdmin || isFaculty) && (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenSlot('Monday', 0)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                    isDarkMode
                      ? 'bg-[#10B981] text-[#061B18] hover:bg-[#10B981]/90'
                      : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign Slot</span>
                </button>

                <button
                  type="button"
                  onClick={handleTogglePublish}
                  title="Toggle publication status"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    isDarkMode
                      ? 'border-[#2DD4BF]/30 text-[#A7C4B5] hover:text-white hover:bg-[#10372E]'
                      : 'border-[#DBEAFE] text-[#64748B] hover:text-[#172554] hover:bg-white'
                  }`}
                >
                  {metadata.isPublished ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
                  <span>{metadata.isPublished ? 'Unpublish' : 'Publish'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsResetConfirmOpen(true)}
                  title="Reset to approved default schedule"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    isDarkMode
                      ? 'border-[#2DD4BF]/20 text-[#A7C4B5] hover:text-rose-400 hover:border-rose-400/40'
                      : 'border-[#DBEAFE] text-[#64748B] hover:text-rose-600 hover:border-rose-300'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Mode Bar */}
      <TimetableFilters
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        highlightCourse={highlightCourse}
        onHighlightCourse={setHighlightCourse}
        mode={viewMode}
        onModeChange={setViewMode}
      />

      {/* Main View Port */}
      {viewMode === 'student' && (
        <StudentTimetable
          schedule={schedule}
          selectedDay={selectedDay}
          highlightCourse={highlightCourse}
          onSlotClick={handleOpenSlot}
          canEdit={isAdmin || isFaculty}
        />
      )}

      {viewMode === 'faculty' && (
        <FacultyTimetable
          schedule={schedule}
          selectedFacultyId={selectedFacultyId}
          onSelectFaculty={setSelectedFacultyId}
          onSlotClick={handleOpenSlot}
        />
      )}

      {viewMode === 'both' && (
        <div className="space-y-10">
          <StudentTimetable
            schedule={schedule}
            selectedDay={selectedDay}
            highlightCourse={highlightCourse}
            onSlotClick={handleOpenSlot}
            canEdit={isAdmin || isFaculty}
          />
          <FacultyTimetable
            schedule={schedule}
            selectedFacultyId={selectedFacultyId}
            onSelectFaculty={setSelectedFacultyId}
            onSlotClick={handleOpenSlot}
          />
          <FacultyWorkload schedule={schedule} />
        </div>
      )}

      {/* Slot Editor Modal */}
      <TimetableEditor
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        day={editDay}
        periodIndex={editPeriod}
        currentCourse={editCourse}
        currentType={editType}
        currentRoom={editRoom}
        schedule={schedule}
        onSave={handleSaveSlot}
      />

      {/* Reset Confirmation Dialog */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl transition-all ${
              isDarkMode
                ? 'bg-[#10372E] border-[#2DD4BF]/30 text-[#F0FDF4]'
                : 'bg-white border-[#DBEAFE] text-[#172554]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold">Reset Timetable to Default?</h3>
                <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-[#A7C4B5]' : 'text-[#64748B]'}`}>
                  This will restore the institutionally approved 6-day x 7-period schedule for CSE VII-A. Any unsaved customizations will be replaced.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  isDarkMode
                    ? 'border-[#2DD4BF]/20 text-[#A7C4B5] hover:bg-[#0B2923]'
                    : 'border-[#DBEAFE] text-[#64748B] hover:bg-[#EEF4FF]'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-all shadow-md"
              >
                Yes, Reset Timetable
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
