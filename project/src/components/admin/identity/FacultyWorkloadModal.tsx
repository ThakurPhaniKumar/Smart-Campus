import React, { useState, useEffect } from "react";
import {
  X,
  BookOpen,
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Layers,
  GraduationCap,
  Save,
  Info,
} from "lucide-react";
import type { FacultyMasterRecord } from "@/types/identityRegistry.types";
import { identityRegistryService } from "@/services/identityRegistryService";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";

interface FacultyWorkloadModalProps {
  faculty: FacultyMasterRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onWorkloadUpdated?: (updated: FacultyMasterRecord) => void;
}

interface AssignedSubjectItem {
  code: string;
  name: string;
  hoursPerWeek: number;
}

export function FacultyWorkloadModal({
  faculty,
  isOpen,
  onClose,
  onWorkloadUpdated,
}: FacultyWorkloadModalProps) {
  const { notify } = useToast();
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [subjects, setSubjects] = useState<AssignedSubjectItem[]>([]);
  const [assignedCourses, setAssignedCourses] = useState<string[]>([]);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [maxHours, setMaxHours] = useState<number>(20);
  const [isSaving, setIsSaving] = useState(false);

  // New subject draft state
  const [newSubCode, setNewSubCode] = useState("");
  const [newSubName, setNewSubName] = useState("");
  const [newSubHours, setNewSubHours] = useState<number>(3);
  const [newClassInput, setNewClassInput] = useState("");
  const [newCourseInput, setNewCourseInput] = useState("");

  useEffect(() => {
    if (faculty) {
      setSubjects(
        faculty.assignedSubjects && faculty.assignedSubjects.length > 0
          ? [...faculty.assignedSubjects]
          : [{ code: "CS301", name: faculty.specialization || "Core Computing", hoursPerWeek: 4 }]
      );
      setAssignedCourses(
        faculty.assignedCourses && faculty.assignedCourses.length > 0
          ? [...faculty.assignedCourses]
          : ["B.Tech CSE"]
      );
      setAssignedClasses(
        faculty.assignedClasses && faculty.assignedClasses.length > 0
          ? [...faculty.assignedClasses]
          : ["CSE-3A", "CSE-4B"]
      );
      setMaxHours(faculty.maxWorkloadHours || 20);
    }
  }, [faculty]);

  if (!isOpen || !faculty) return null;

  // Calculate total weekly hours
  const totalWeeklyHours = subjects.reduce((sum, s) => sum + (Number(s.hoursPerWeek) || 0), 0);
  const utilizationPct = Math.min(Math.round((totalWeeklyHours / (maxHours || 1)) * 100), 150);

  const isOverloaded = totalWeeklyHours > maxHours;
  const isUnderloaded = totalWeeklyHours < 10;

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubCode.trim() || !newSubName.trim()) {
      notify("Please provide subject code and subject title.");
      return;
    }

    if (subjects.some((s) => s.code.toUpperCase() === newSubCode.trim().toUpperCase())) {
      notify(`Subject with code ${newSubCode.trim().toUpperCase()} is already assigned.`);
      return;
    }

    const updated = [
      ...subjects,
      {
        code: newSubCode.trim().toUpperCase(),
        name: newSubName.trim(),
        hoursPerWeek: Math.max(1, Number(newSubHours) || 3),
      },
    ];
    setSubjects(updated);
    setNewSubCode("");
    setNewSubName("");
    setNewSubHours(3);
    notify(`Assigned subject ${newSubCode.trim().toUpperCase()} to workload.`);
  };

  const handleRemoveSubject = (code: string) => {
    if (subjects.length <= 1) {
      notify("Faculty must have at least one assigned subject.");
      return;
    }
    const updated = subjects.filter((s) => s.code !== code);
    setSubjects(updated);
  };

  const handleHoursChange = (code: string, delta: number) => {
    setSubjects((prev) =>
      prev.map((s) => {
        if (s.code === code) {
          const nextVal = Math.max(1, Math.min(12, s.hoursPerWeek + delta));
          return { ...s, hoursPerWeek: nextVal };
        }
        return s;
      })
    );
  };

  const handleAddClass = () => {
    if (!newClassInput.trim()) return;
    if (!assignedClasses.includes(newClassInput.trim())) {
      setAssignedClasses([...assignedClasses, newClassInput.trim()]);
    }
    setNewClassInput("");
  };

  const handleRemoveClass = (cls: string) => {
    setAssignedClasses(assignedClasses.filter((c) => c !== cls));
  };

  const handleAddCourse = () => {
    if (!newCourseInput.trim()) return;
    if (!assignedCourses.includes(newCourseInput.trim())) {
      setAssignedCourses([...assignedCourses, newCourseInput.trim()]);
    }
    setNewCourseInput("");
  };

  const handleRemoveCourse = (crs: string) => {
    setAssignedCourses(assignedCourses.filter((c) => c !== crs));
  };

  const handleSaveWorkload = async () => {
    setIsSaving(true);
    try {
      const updated = identityRegistryService.updateFacultyWorkload(faculty.id, {
        weeklyWorkloadHours: totalWeeklyHours,
        maxWorkloadHours: maxHours,
        assignedSubjects: subjects,
        assignedCourses,
        assignedClasses,
      });

      if (updated) {
        notify(`Workload updated successfully for ${faculty.fullName} (${totalWeeklyHours} Hrs/Week).`);
        if (onWorkloadUpdated) {
          onWorkloadUpdated(updated);
        }
        onClose();
      }
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : "Failed to update workload");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-slate-100">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-cyan-900/30">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-extrabold text-white">Academic Workload Management</h3>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {faculty.id}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {faculty.fullName} • {faculty.designation} • {faculty.department}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Workload Meter Banner */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/60 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400">Total Teaching Load</span>
                <div className="flex items-baseline space-x-2 mt-0.5">
                  <span className="text-2xl font-black text-white">{totalWeeklyHours}</span>
                  <span className="text-sm font-semibold text-slate-400">/ {maxHours} Hours / Week</span>
                </div>
              </div>
              <div>
                {isOverloaded ? (
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Overload Limit Exceeded</span>
                  </span>
                ) : isUnderloaded ? (
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Info className="w-3.5 h-3.5" />
                    <span>Under-allocated (&lt;10h)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Optimal Load ({utilizationPct}%)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isOverloaded
                    ? "bg-rose-500"
                    : utilizationPct >= 80
                    ? "bg-emerald-500"
                    : "bg-cyan-500"
                }`}
                style={{ width: `${Math.min(utilizationPct, 100)}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs text-slate-400 pt-1">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800/80">
                <span className="block font-bold text-slate-200">{subjects.length}</span>
                <span className="text-[10px]">Subjects</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800/80">
                <span className="block font-bold text-slate-200">{assignedClasses.length}</span>
                <span className="text-[10px]">Sections</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800/80">
                <span className="block font-bold text-slate-200">{assignedCourses.length}</span>
                <span className="text-[10px]">Programs</span>
              </div>
            </div>
          </div>

          {/* Assigned Subjects Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Assigned Subjects & Teaching Hours</span>
              </h4>
              <span className="text-[11px] text-slate-400">{subjects.length} Subjects Assigned</span>
            </div>

            <div className="space-y-2">
              {subjects.map((sub) => (
                <div
                  key={sub.code}
                  className="p-3 rounded-xl border border-slate-800 bg-slate-950/40 flex items-center justify-between gap-3 hover:border-slate-700 transition"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono text-xs font-bold">
                      {sub.code.slice(0, 3)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-emerald-300">{sub.code}</span>
                        <span className="text-xs font-medium text-white">{sub.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500">Curriculum standard lecture & lab allotment</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {/* Hours Stepper */}
                    <div className="flex items-center space-x-1 border border-slate-800 rounded-lg p-0.5 bg-slate-900 text-xs">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleHoursChange(sub.code, -1)}
                          className="w-5 h-5 flex items-center justify-center rounded hover:bg-slate-800 text-slate-300 font-bold"
                          title="Decrease Hours"
                        >
                          -
                        </button>
                      )}
                      <span className="px-2 font-mono font-bold text-cyan-300">
                        {sub.hoursPerWeek} hrs
                      </span>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => handleHoursChange(sub.code, 1)}
                          className="w-5 h-5 flex items-center justify-center rounded hover:bg-slate-800 text-slate-300 font-bold"
                          title="Increase Hours"
                        >
                          +
                        </button>
                      )}
                    </div>

                    {/* Delete subject */}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveSubject(sub.code)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition"
                        title="Remove Subject"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Add Subject Form (Admin Only) */}
            {isAdmin && (
              <form
                onSubmit={handleAddSubject}
                className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-slate-950/20 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end mt-2"
              >
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Subject Code</label>
                  <input
                    type="text"
                    value={newSubCode}
                    onChange={(e) => setNewSubCode(e.target.value)}
                    placeholder="e.g. CS402"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Subject Name</label>
                  <input
                    type="text"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    placeholder="e.g. Machine Learning & Neural Nets"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1">
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">Hours/Wk</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={newSubHours}
                      onChange={(e) => setNewSubHours(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center space-x-1 shrink-0 h-[32px] mt-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Assign</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Assigned Classes & Programs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Sections / Classes */}
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Target Sections / Batches
              </span>
              <div className="flex flex-wrap gap-1.5 min-h-[36px]">
                {assignedClasses.map((cls) => (
                  <span
                    key={cls}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs bg-slate-900 border border-slate-800 text-slate-200"
                  >
                    <span>{cls}</span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveClass(cls)}
                        className="text-slate-500 hover:text-rose-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {isAdmin && (
                <div className="flex items-center space-x-2 pt-2">
                  <input
                    type="text"
                    value={newClassInput}
                    onChange={(e) => setNewClassInput(e.target.value)}
                    placeholder="Add section (e.g. CSE-5C)"
                    className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-800 bg-slate-900 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddClass}
                    className="px-2.5 py-1 text-xs font-bold bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Courses / Degree Programs */}
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Degree Programs Handled
              </span>
              <div className="flex flex-wrap gap-1.5 min-h-[36px]">
                {assignedCourses.map((crs) => (
                  <span
                    key={crs}
                    className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs bg-cyan-950/40 border border-cyan-800/40 text-cyan-300"
                  >
                    <GraduationCap className="w-3 h-3 text-cyan-400" />
                    <span>{crs}</span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCourse(crs)}
                        className="text-cyan-500 hover:text-rose-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {isAdmin && (
                <div className="flex items-center space-x-2 pt-2">
                  <input
                    type="text"
                    value={newCourseInput}
                    onChange={(e) => setNewCourseInput(e.target.value)}
                    placeholder="Add program (e.g. M.Tech AI)"
                    className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-800 bg-slate-900 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddCourse}
                    className="px-2.5 py-1 text-xs font-bold bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-200"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Clock className="w-4 h-4 text-slate-500" />
            <span>Weekly Workload Ceiling: </span>
            {isAdmin ? (
              <input
                type="number"
                min="10"
                max="35"
                value={maxHours}
                onChange={(e) => setMaxHours(Number(e.target.value))}
                className="w-14 px-1.5 py-0.5 rounded border border-slate-800 bg-slate-950 text-white font-mono text-xs text-center"
              />
            ) : (
              <span className="font-mono font-bold text-white">{maxHours}</span>
            )}
            <span>Hrs/Week</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            {isAdmin && (
              <button
                onClick={handleSaveWorkload}
                disabled={isSaving}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 transition flex items-center space-x-1.5 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? "Saving..." : "Save Workload"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
