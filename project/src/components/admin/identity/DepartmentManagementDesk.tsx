import React, { useState } from "react";
import {
  Building2,
  Users,
  GraduationCap,
  Plus,
  Search,
  Filter,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  X,
  Phone,
  Mail,
  Award,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { identityRegistryService } from "@/services/identityRegistryService";
import type { DepartmentMasterRecord } from "@/types/identityRegistry.types";
import { useToast } from "@/context/ToastContext";

export function DepartmentManagementDesk() {
  const { notify } = useToast();
  const [departments, setDepartments] = useState<DepartmentMasterRecord[]>(() =>
    identityRegistryService.getDepartments()
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modals state
  const [selectedDept, setSelectedDept] = useState<DepartmentMasterRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRosterModalOpen, setIsRosterModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<DepartmentMasterRecord>>({
    code: "",
    name: "",
    hodName: "",
    hodEmail: "",
    coordinatorName: "",
    phone: "+91 94401 ",
    studentCapacity: 200,
    facultyCapacity: 120,
    coursesCount: 2,
    subjectsCount: 20,
    academicYear: "2026-2027",
    status: "Active",
    establishedYear: 2004,
    labsCount: 6,
    budgetAllocated: "₹50,00,000",
    description: "",
  });

  const filteredDepts = departments.filter((d) => {
    const matchSearch =
      d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.hodName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === "ALL" || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalStudentsAll = departments.reduce((acc, d) => acc + d.totalStudents, 0);
  const totalFacultyAll = departments.reduce((acc, d) => acc + d.totalFaculty, 0);

  const handleSaveEdit = () => {
    if (!selectedDept) return;
    const updated = identityRegistryService.updateDepartment(selectedDept.id, formData);
    if (updated) {
      setDepartments(identityRegistryService.getDepartments());
      notify(`Department ${updated.name} updated successfully.`);
      setIsEditModalOpen(false);
    }
  };

  const handleAddDept = () => {
    if (!formData.name || !formData.code || !formData.hodName) {
      notify("Please fill in Department Name, Code, and HOD Name.");
      return;
    }
    const created = identityRegistryService.addDepartment(formData as any);
    setDepartments(identityRegistryService.getDepartments());
    notify(`New department ${created.name} (${created.code}) created successfully.`);
    setIsAddModalOpen(false);
  };

  const handleToggleStatus = (dept: DepartmentMasterRecord) => {
    const newStatus = dept.status === "Active" ? "Deactivated" : "Active";
    identityRegistryService.updateDepartment(dept.id, { status: newStatus });
    setDepartments(identityRegistryService.getDepartments());
    notify(`Department ${dept.code} status changed to ${newStatus}.`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Banner & Overall Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 relative overflow-hidden">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Departments</span>
          <div className="text-2xl font-black text-white mt-1">{departments.length}</div>
          <span className="text-[10px] text-emerald-400 font-medium">12 Core Academic Schools</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 relative overflow-hidden">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Enrolled Students</span>
          <div className="text-2xl font-black text-cyan-400 mt-1">{totalStudentsAll.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">Distributed Across 12 Depts</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 relative overflow-hidden">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Active Faculty & Staff</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{totalFacultyAll.toLocaleString()}</div>
          <span className="text-[10px] text-slate-400">1,000 Allocated Positions</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 relative overflow-hidden">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Overall Ratio</span>
          <div className="text-2xl font-black text-purple-400 mt-1">
            {(totalStudentsAll / (totalFacultyAll || 1)).toFixed(2)} : 1
          </div>
          <span className="text-[10px] text-emerald-400 font-medium">UGC Benchmark Compliant</span>
        </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by department, code, HOD..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border bg-slate-900/60 border-slate-800 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border bg-slate-900/60 border-slate-800 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="Active">Active Only</option>
            <option value="Deactivated">Deactivated</option>
          </select>
        </div>

        <button
          onClick={() => {
            setFormData({
              code: "",
              name: "",
              hodName: "",
              hodEmail: "",
              coordinatorName: "",
              phone: "+91 94401 ",
              studentCapacity: 200,
              facultyCapacity: 120,
              coursesCount: 2,
              subjectsCount: 20,
              academicYear: "2026-2027",
              status: "Active",
              establishedYear: 2026,
              labsCount: 4,
              budgetAllocated: "₹40,00,000",
              description: "",
            });
            setIsAddModalOpen(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Department</span>
        </button>
      </div>

      {/* Departments Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDepts.map((dept) => {
          const ratio = (dept.totalStudents / (dept.totalFaculty || 1)).toFixed(2);
          const studentCapacityPct = Math.round((dept.totalStudents / (dept.studentCapacity || 1)) * 100);

          return (
            <div
              key={dept.id}
              className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-slate-700 transition space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-700 flex items-center justify-center font-black text-white text-xs shadow-md">
                      {dept.code}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white leading-snug">{dept.name}</h4>
                      <span className="text-[10px] text-slate-400 font-mono">Est. {dept.establishedYear} · {dept.code}</span>
                    </div>
                  </div>
                  <span
                    className={`text-[9.5px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      dept.status === "Active"
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {dept.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {dept.description}
                </p>

                {/* HOD & Coordinator */}
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-1.5 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Head of Department (HOD)</span>
                  </div>
                  <div className="font-bold text-emerald-300 truncate">{dept.hodName}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">{dept.hodEmail}</div>
                </div>

                {/* Numbers & Ratios */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-slate-950/30">
                    <span className="text-[9.5px] text-slate-400 uppercase block">Students</span>
                    <span className="font-bold text-cyan-300 font-mono text-sm">{dept.totalStudents}</span>
                    <span className="text-[9px] text-slate-500 block">/ {dept.studentCapacity} cap</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/30">
                    <span className="text-[9.5px] text-slate-400 uppercase block">Faculty</span>
                    <span className="font-bold text-emerald-300 font-mono text-sm">{dept.totalFaculty}</span>
                    <span className="text-[9px] text-slate-500 block">/ {dept.facultyCapacity} cap</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-950/30">
                    <span className="text-[9.5px] text-slate-400 uppercase block">Ratio</span>
                    <span className="font-bold text-purple-300 font-mono text-sm">{ratio} : 1</span>
                    <span className="text-[9px] text-slate-500 block">S:F</span>
                  </div>
                </div>

                {/* Capacity Meter */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Student Intake Load</span>
                    <span className="font-mono font-bold text-slate-300">{studentCapacityPct}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        studentCapacityPct > 90 ? "bg-amber-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${Math.min(studentCapacityPct, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs">
                <button
                  onClick={() => {
                    setSelectedDept(dept);
                    setIsRosterModalOpen(true);
                  }}
                  className="text-cyan-400 hover:text-cyan-300 font-semibold"
                >
                  View Rosters & Stats
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedDept(dept);
                      setFormData({ ...dept });
                      setIsEditModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    title="Edit Department"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleToggleStatus(dept)}
                    className={`text-[10px] px-2 py-1 rounded-lg border font-semibold transition ${
                      dept.status === "Active"
                        ? "text-slate-400 hover:text-rose-400 border-slate-800 hover:border-rose-500/30"
                        : "text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                    }`}
                  >
                    {dept.status === "Active" ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Department Modal */}
      {isEditModalOpen && selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Edit Department — {selectedDept.name}</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Department Name</label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">HOD Full Name</label>
                <input
                  type="text"
                  value={formData.hodName || ""}
                  onChange={(e) => setFormData({ ...formData, hodName: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">HOD Email</label>
                <input
                  type="email"
                  value={formData.hodEmail || ""}
                  onChange={(e) => setFormData({ ...formData, hodEmail: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Contact Phone</label>
                <input
                  type="text"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Student Intake Capacity</label>
                <input
                  type="number"
                  value={formData.studentCapacity || 200}
                  onChange={(e) => setFormData({ ...formData, studentCapacity: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Faculty Position Capacity</label>
                <input
                  type="number"
                  value={formData.facultyCapacity || 120}
                  onChange={(e) => setFormData({ ...formData, facultyCapacity: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Department Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Create New Department</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Department Name</label>
                <input
                  type="text"
                  placeholder="e.g. Chemical Engineering"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Department Code</label>
                <input
                  type="text"
                  placeholder="e.g. CHE"
                  value={formData.code || ""}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white uppercase font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">HOD Full Name</label>
                <input
                  type="text"
                  placeholder="Dr. ..."
                  value={formData.hodName || ""}
                  onChange={(e) => setFormData({ ...formData, hodName: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">HOD Email</label>
                <input
                  type="email"
                  placeholder="hod.dept@smartcampus.edu"
                  value={formData.hodEmail || ""}
                  onChange={(e) => setFormData({ ...formData, hodEmail: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Student Intake Capacity</label>
                <input
                  type="number"
                  value={formData.studentCapacity || 150}
                  onChange={(e) => setFormData({ ...formData, studentCapacity: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Faculty Position Capacity</label>
                <input
                  type="number"
                  value={formData.facultyCapacity || 80}
                  onChange={(e) => setFormData({ ...formData, facultyCapacity: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleAddDept}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
              >
                Create Department
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Department Roster & Stats Modal */}
      {isRosterModalOpen && selectedDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">{selectedDept.name} ({selectedDept.code})</h3>
                <p className="text-xs text-slate-400">Academic Roster & Department Allocation Metrics</p>
              </div>
              <button onClick={() => setIsRosterModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase">Enrolled Students</span>
                <div className="text-lg font-black text-cyan-400 mt-0.5">{selectedDept.totalStudents}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase">Faculty Assigned</span>
                <div className="text-lg font-black text-emerald-400 mt-0.5">{selectedDept.totalFaculty}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase">Student-Faculty Ratio</span>
                <div className="text-lg font-black text-purple-400 mt-0.5">
                  {(selectedDept.totalStudents / (selectedDept.totalFaculty || 1)).toFixed(2)} : 1
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-300 space-y-2">
              <div className="font-bold text-white">Department Governance</div>
              <div className="grid grid-cols-2 gap-2">
                <div>HOD: <span className="font-semibold text-emerald-300">{selectedDept.hodName}</span></div>
                <div>Coordinator: <span className="text-slate-300">{selectedDept.coordinatorName}</span></div>
                <div>Offered Degree Programs: <span className="font-mono text-cyan-300">{selectedDept.coursesCount} Programs</span></div>
                <div>Curriculum Subjects: <span className="font-mono text-cyan-300">{selectedDept.subjectsCount} Subjects</span></div>
                <div>Dedicated Research Labs: <span className="text-slate-200">{selectedDept.labsCount} Laboratories</span></div>
                <div>Annual R&D Budget: <span className="text-emerald-400 font-bold">{selectedDept.budgetAllocated}</span></div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                onClick={() => setIsRosterModalOpen(false)}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
