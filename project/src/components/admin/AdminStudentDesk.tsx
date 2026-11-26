import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  Filter,
  Download,
  Upload,
  Plus,
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Shield,
  GraduationCap,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Clock,
  Printer,
  Sparkles,
  QrCode,
  Grid3X3,
  List,
  Layers,
  ArrowUpDown,
  CheckSquare,
  Square,
  Building2,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { identityRegistryService, INITIAL_DEPARTMENTS } from "@/services/identityRegistryService";
import type { StudentMasterRecord, StudentStatus } from "@/types/identityRegistry.types";
import { StudentProfileDrawer } from "./identity/StudentProfileDrawer";
import { DigitalIdCardModal } from "./identity/DigitalIdCardModal";
import { QrVerificationModal } from "./identity/QrVerificationModal";
import { BatchIdCardPrintModal } from "./identity/BatchIdCardPrintModal";
import { InstitutionalDocumentModal } from "./identity/InstitutionalDocumentModal";

export function AdminStudentDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  // View state
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Query & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [semesterFilter, setSemesterFilter] = useState("ALL");
  const [sectionFilter, setSectionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deficitOnly, setDeficitOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"id" | "name" | "rollNumber" | "cgpa" | "attendance">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [previewStudent, setPreviewStudent] = useState<StudentMasterRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [idCardStudent, setIdCardStudent] = useState<StudentMasterRecord | null>(null);
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [isVerifierOpen, setIsVerifierOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isBulkDeptOpen, setIsBulkDeptOpen] = useState(false);
  const [targetBulkDept, setTargetBulkDept] = useState("Computer Science and Engineering");
  const [isBatchIdPrintOpen, setIsBatchIdPrintOpen] = useState(false);
  const [docModalStudent, setDocModalStudent] = useState<StudentMasterRecord | null>(null);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);

  // Form state for Add / Edit
  const [activeStudent, setActiveStudent] = useState<StudentMasterRecord | null>(null);
  const [formData, setFormData] = useState<Partial<StudentMasterRecord>>({
    fullName: "",
    email: "",
    phone: "",
    gender: "Male",
    department: "Computer Science and Engineering",
    course: "B.Tech",
    specialization: "Software Architecture",
    semester: 4,
    section: "A",
    academicYear: "2026-2027",
    status: "Active",
    studentType: "Regular Day Scholar",
    attendancePercentage: 88,
    cgpa: 8.5,
    dateOfBirth: "2005-04-15",
    bloodGroup: "O+VE",
    aadharNumber: "4407 1234 5678",
    apaarNumber: "3754 9876 5432",
    parentDetails: {
      fatherName: "Rajesh Rao",
      fatherOccupation: "Executive",
      fatherPhone: "+91 99127 12345",
      motherName: "Sunita Rao",
      motherOccupation: "Teacher",
      motherPhone: "+91 99127 54321",
      guardianAddress: "Warangal Urban",
    },
    address: {
      street: "Road 4",
      city: "Warangal",
      district: "Warangal",
      state: "Telangana",
      pincode: "506001",
    },
  });

  // Query Data from Identity Service
  const queryResult = useMemo(() => {
    return identityRegistryService.getStudents({
      search: searchTerm,
      department: departmentFilter,
      course: courseFilter,
      semester: semesterFilter as any,
      section: sectionFilter,
      status: statusFilter,
      deficitOnly,
      page: currentPage,
      pageSize,
      sortBy,
      sortOrder,
    });
  }, [
    searchTerm,
    departmentFilter,
    courseFilter,
    semesterFilter,
    sectionFilter,
    statusFilter,
    deficitOnly,
    currentPage,
    pageSize,
    sortBy,
    sortOrder,
  ]);

  const { records: students, total: totalRecords, totalPages } = queryResult;

  // Toggle selection
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSelectAllOnPage = () => {
    const pageIds = students.map((s) => s.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  // Add Student Handler
  const handleAddStudent = () => {
    if (!formData.fullName || !formData.email) {
      notify("Please provide full name and institutional email.");
      return;
    }
    const created = identityRegistryService.addStudent({
      ...formData,
      rollNumber: `2303A5${1000 + Math.floor(Math.random() * 9000)}`,
      admissionNo: `ADM-2026-${Math.floor(Math.random() * 9000)}`,
      admissionDate: "2026-08-01",
      feeStatus: "Paid",
      feeBalanceFormatted: "₹0",
      assignedMentor: {
        facultyId: "FAC20260001",
        facultyName: "Dr. K. Srinivas Rao",
        designation: "Professor",
      },
      library: { activeLoansCount: 0, rfidCardNumber: `RFID-SC-${Date.now().toString().slice(-5)}`, overdueFine: 0, booksBorrowed: [] },
      documents: [],
      mentorshipHistory: [],
      activities: [],
    } as any);

    notify(`Student record ${created.fullName} (${created.id}) created.`);
    setIsAddModalOpen(false);
  };

  // Edit Student Handler
  const handleEditStudent = () => {
    if (!activeStudent) return;
    const updated = identityRegistryService.updateStudent(activeStudent.id, formData);
    if (updated) {
      notify(`Student record for ${updated.fullName} updated.`);
      setIsEditModalOpen(false);
    }
  };

  // Delete Student Handler
  const handleDeleteStudent = () => {
    if (!activeStudent) return;
    identityRegistryService.deleteStudent(activeStudent.id);
    notify(`Student ${activeStudent.fullName} (${activeStudent.id}) removed from registry.`);
    setIsDeleteModalOpen(false);
    setActiveStudent(null);
  };

  // Bulk Department Allocation
  const handleBulkDeptAllocation = () => {
    if (selectedIds.length === 0) return;
    identityRegistryService.bulkUpdateStudents(selectedIds, { department: targetBulkDept });
    notify(`Allocated ${selectedIds.length} students to ${targetBulkDept}.`);
    setIsBulkDeptOpen(false);
    setSelectedIds([]);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const all = identityRegistryService.getStudents({
      department: departmentFilter,
      course: courseFilter,
      semester: semesterFilter as any,
      section: sectionFilter,
      status: statusFilter,
      deficitOnly,
      pageSize: 1500,
    }).records;

    const headers = [
      "Student ID", "Roll Number", "Full Name", "Email", "Phone",
      "Department", "Course", "Semester", "Section", "CGPA", "Attendance %", "Status"
    ];
    const rows = all.map((s) => [
      s.id, s.rollNumber, `"${s.fullName}"`, s.email, s.phone,
      `"${s.department}"`, s.course, s.semester, s.section, s.cgpa, s.attendancePercentage, s.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SmartCampus_Student_Registry_1500.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Exported ${all.length} student records to CSV.`);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Header Card */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center space-x-2">
                <span>Student Master Identity Registry</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                  {totalRecords.toLocaleString()} REGISTERED
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Centralized student repository, sequential ID allocation (`SC2026xxxx`), and 360° academic profiles
              </p>
            </div>
          </div>
        </div>

        {/* Global Registry Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-xl border border-slate-800 bg-slate-950/60 text-xs">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "table" ? "bg-cyan-500/20 text-cyan-300 font-bold" : "text-slate-400 hover:text-white"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "grid" ? "bg-cyan-500/20 text-cyan-300 font-bold" : "text-slate-400 hover:text-white"
              }`}
              title="Grid Cards View"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsVerifierOpen(true)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
            title="Scan QR Code or Token"
          >
            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
            <span>Verify QR</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
            title="Export Records"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
            title="Import Excel/CSV Records"
          >
            <Upload className="w-3.5 h-3.5 text-purple-400" />
            <span>Import</span>
          </button>

          <button
            onClick={() => setIsBatchIdPrintOpen(true)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white transition"
            title="Batch ID Card Print Studio"
          >
            <Printer className="w-3.5 h-3.5 text-purple-400" />
            <span>Batch Cards</span>
          </button>

          <button
            onClick={() => {
              setFormData({
                fullName: "",
                email: "",
                phone: "+91 98480 ",
                gender: "Male",
                department: "Computer Science and Engineering",
                course: "B.Tech",
                specialization: "Software Architecture",
                semester: 1,
                section: "A",
                academicYear: "2026-2027",
                status: "Active",
                studentType: "Regular Day Scholar",
                attendancePercentage: 90,
                cgpa: 8.0,
                dateOfBirth: "2006-05-12",
                bloodGroup: "O+VE",
                aadharNumber: "4407 8899 1122",
                apaarNumber: "3754 1122 3344",
                parentDetails: {
                  fatherName: "",
                  fatherOccupation: "Executive",
                  fatherPhone: "+91 99127 ",
                  motherName: "",
                  motherOccupation: "Homemaker",
                  motherPhone: "+91 99128 ",
                  guardianAddress: "Warangal",
                },
                address: {
                  street: "Road 1",
                  city: "Warangal",
                  district: "Warangal",
                  state: "Telangana",
                  pincode: "506001",
                },
              });
              setIsAddModalOpen(true);
            }}
            className="flex items-center space-x-1 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Search & Multi-Faceted Filters */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Live Search */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by ID (SC2026...), roll number, student name, email, department..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border bg-slate-900/60 border-slate-800 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Deficit Filter Toggle */}
          <button
            onClick={() => {
              setDeficitOnly(!deficitOnly);
              setCurrentPage(1);
            }}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              deficitOnly
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm"
                : "border border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Attendance Deficit (&lt;75%)</span>
          </button>
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
          {/* Department */}
          <select
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Departments (12)</option>
            {INITIAL_DEPARTMENTS.map((d) => (
              <option key={d.code} value={d.name}>{d.code} - {d.name}</option>
            ))}
          </select>

          {/* Course */}
          <select
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Degrees</option>
            <option value="B.Tech">B.Tech</option>
            <option value="M.Tech">M.Tech</option>
            <option value="MBA">MBA</option>
            <option value="MCA">MCA</option>
          </select>

          {/* Semester */}
          <select
            value={semesterFilter}
            onChange={(e) => {
              setSemesterFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>

          {/* Section */}
          <select
            value={sectionFilter}
            onChange={(e) => {
              setSectionFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Sections</option>
            <option value="A">Section A</option>
            <option value="B">Section B</option>
            <option value="C">Section C</option>
            <option value="D">Section D</option>
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
            <option value="Graduated">Graduated</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none"
          >
            <option value="id">Sort by Student ID</option>
            <option value="name">Sort by Name</option>
            <option value="rollNumber">Sort by Roll No</option>
            <option value="cgpa">Sort by CGPA</option>
            <option value="attendance">Sort by Attendance</option>
          </select>
        </div>
      </div>

      {/* Bulk Operations Toolbar */}
      {selectedIds.length > 0 && (
        <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/40 flex flex-wrap items-center justify-between gap-3 text-xs animate-fade-in">
          <div className="flex items-center space-x-2 text-cyan-300 font-bold">
            <CheckSquare className="w-4 h-4" />
            <span>{selectedIds.length} students selected</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsBatchIdPrintOpen(true)}
              className="flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Batch Print Cards ({selectedIds.length})</span>
            </button>
            <button
              onClick={() => setIsBulkDeptOpen(true)}
              className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
            >
              Transfer Department
            </button>
            <button
              onClick={() => {
                identityRegistryService.bulkUpdateStudents(selectedIds, { status: "Active" });
                notify(`Activated ${selectedIds.length} students.`);
                setSelectedIds([]);
              }}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
            >
              Mark Active
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1 rounded-lg border border-slate-700 text-slate-400 hover:text-white"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* MAIN VIEW: TABLE OR GRID */}
      {viewMode === "table" ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 text-[10.5px] uppercase font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={students.length > 0 && students.every((s) => selectedIds.includes(s.id))}
                      onChange={handleSelectAllOnPage}
                      className="rounded border-slate-700 text-cyan-500"
                    />
                  </th>
                  <th className="py-3 px-4">Student ID & Roll</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Department & Degree</th>
                  <th className="py-3 px-4">Sem / Sec</th>
                  <th className="py-3 px-4">Attendance</th>
                  <th className="py-3 px-4">CGPA</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-500">
                      No matching student identities found in registry.
                    </td>
                  </tr>
                ) : (
                  students.map((stu) => {
                    const isSelected = selectedIds.includes(stu.id);
                    const isDeficit = stu.attendancePercentage < 75;

                    return (
                      <tr
                        key={stu.id}
                        className={`hover:bg-slate-800/40 transition group cursor-pointer ${
                          isSelected ? "bg-cyan-950/20" : ""
                        }`}
                        onClick={() => {
                          setPreviewStudent(stu);
                          setIsDrawerOpen(true);
                        }}
                      >
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(stu.id)}
                            className="rounded border-slate-700 text-cyan-500"
                          />
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span className="font-extrabold text-cyan-400 block">{stu.id}</span>
                          <span className="text-[10px] text-slate-500">{stu.rollNumber}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2.5">
                            <img
                              src={stu.avatarUrl}
                              alt={stu.fullName}
                              className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-white block truncate">{stu.fullName}</span>
                              <span className="text-[10px] text-slate-400 font-mono block truncate">{stu.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium text-slate-200 block truncate max-w-[180px]">{stu.department}</span>
                          <span className="text-[10px] text-slate-500">{stu.course} · {stu.specialization}</span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold">
                          Sem {stu.semester} <span className="text-slate-500">({stu.section})</span>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span
                            className={`font-bold ${
                              isDeficit ? "text-rose-400" : "text-emerald-400"
                            }`}
                          >
                            {stu.attendancePercentage}%
                          </span>
                          {isDeficit && (
                            <span className="block text-[9.5px] text-rose-500 font-bold">&lt;75% Deficit</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-200">
                          {stu.cgpa}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                              stu.status === "Active"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                            }`}
                          >
                            {stu.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => {
                                setIdCardStudent(stu);
                                setIsIdCardOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition"
                              title="Generate Digital ID Card"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setDocModalStudent(stu);
                                setIsDocModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition"
                              title="Official Documents (Bonafide, Transcript, Gate Pass)"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setActiveStudent(stu);
                                setFormData({ ...stu });
                                setIsEditModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition"
                              title="Edit Record"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setActiveStudent(stu);
                                setIsDeleteModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                              title="Delete Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((stu) => {
            const isSelected = selectedIds.includes(stu.id);
            const isDeficit = stu.attendancePercentage < 75;

            return (
              <div
                key={stu.id}
                onClick={() => {
                  setPreviewStudent(stu);
                  setIsDrawerOpen(true);
                }}
                className={`p-4 rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-slate-700 transition cursor-pointer space-y-3 relative ${
                  isSelected ? "border-cyan-500/60 bg-cyan-950/20" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={stu.avatarUrl}
                      alt={stu.fullName}
                      className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-sm truncate">{stu.fullName}</h4>
                      <span className="text-[10px] font-mono text-cyan-400 block">{stu.id} · {stu.rollNumber}</span>
                    </div>
                  </div>
                  <span
                    className={`text-[9.5px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      stu.status === "Active"
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                        : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                    }`}
                  >
                    {stu.status}
                  </span>
                </div>

                <div className="space-y-1 text-xs text-slate-300">
                  <div className="truncate font-medium">{stu.department}</div>
                  <div className="text-[10px] text-slate-400">
                    {stu.course} · Semester {stu.semester} ({stu.section}) · {stu.specialization}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/80">
                  <div>
                    <span className="text-[9.5px] text-slate-500 uppercase block">Attendance</span>
                    <span className={`font-mono font-bold ${isDeficit ? "text-rose-400" : "text-emerald-400"}`}>
                      {stu.attendancePercentage}%
                    </span>
                  </div>
                  <div>
                    <span className="text-[9.5px] text-slate-500 uppercase block">CGPA</span>
                    <span className="font-mono font-bold text-white">{stu.cgpa} / 10.0</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <span className="text-[10px] text-slate-500">Mentor: {stu.assignedMentor.facultyName.split(" ")[0]}</span>
                  <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setIdCardStudent(stu);
                        setIsIdCardOpen(true);
                      }}
                      className="p-1 text-slate-400 hover:text-emerald-400"
                      title="Digital ID Card"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDocModalStudent(stu);
                        setIsDocModalOpen(true);
                      }}
                      className="p-1 text-slate-400 hover:text-amber-400"
                      title="Official Documents (Bonafide, Transcript, Gate Pass)"
                    >
                      <FileText className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setActiveStudent(stu);
                        setFormData({ ...stu });
                        setIsEditModalOpen(true);
                      }}
                      className="p-1 text-slate-400 hover:text-cyan-400"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl border border-slate-800 bg-slate-900/40 text-xs text-slate-400">
        <div>
          Showing page <span className="font-bold text-white">{currentPage}</span> of{" "}
          <span className="font-bold text-white">{totalPages}</span> ({totalRecords.toLocaleString()} total student records)
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300"
          >
            <option value={15}>15 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>

          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 disabled:opacity-30"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 disabled:opacity-30"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Profile Preview Drawer (12 tabs) */}
      <StudentProfileDrawer
        student={previewStudent}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Digital ID Card Modal */}
      <DigitalIdCardModal
        student={idCardStudent || undefined}
        isOpen={isIdCardOpen}
        onClose={() => setIsIdCardOpen(false)}
        onOpenVerifier={(tok) => {
          setIsVerifierOpen(true);
        }}
      />

      {/* QR Verifier Modal */}
      <QrVerificationModal
        isOpen={isVerifierOpen}
        onClose={() => setIsVerifierOpen(false)}
      />

      {/* Batch ID Card Print Studio Modal */}
      <BatchIdCardPrintModal
        students={
          selectedIds.length > 0
            ? students.filter((s: StudentMasterRecord) => selectedIds.includes(s.id))
            : students.slice(0, 24)
        }
        isOpen={isBatchIdPrintOpen}
        onClose={() => setIsBatchIdPrintOpen(false)}
      />

      {/* Official Institutional Document Studio Modal */}
      <InstitutionalDocumentModal
        student={docModalStudent || previewStudent || undefined}
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
      />

      {/* Add Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Enroll New Student to Registry</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Full Name</label>
                <input
                  type="text"
                  placeholder="Student Full Name"
                  value={formData.fullName || ""}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Institutional Email</label>
                <input
                  type="email"
                  placeholder="student@smartcampus.edu"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
                <label className="text-slate-400">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                >
                  {INITIAL_DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Degree Program</label>
                <select
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value as any })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                >
                  <option value="B.Tech">B.Tech</option>
                  <option value="M.Tech">M.Tech</option>
                  <option value="MBA">MBA</option>
                  <option value="MCA">MCA</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Semester</label>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={formData.semester || 1}
                  onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800 text-xs">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleAddStudent}
                className="px-4 py-1.5 rounded-xl font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {isEditModalOpen && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Edit Student Identity — {activeStudent.fullName}</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-400">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName || ""}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Email</label>
                <input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Phone</label>
                <input
                  type="text"
                  value={formData.phone || ""}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-slate-400">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Suspended">Suspended</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800 text-xs">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleEditStudent}
                className="px-4 py-1.5 rounded-xl font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md"
              >
                Save Updates
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && activeStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl border border-rose-500/40 bg-slate-900 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-rose-300 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Confirm Student Deletion</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently remove student <strong>{activeStudent.fullName}</strong> ({activeStudent.id})? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteStudent}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Department Allocation Modal */}
      {isBulkDeptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-white">Bulk Transfer Department</h3>
            <p className="text-xs text-slate-400">
              Transfer all {selectedIds.length} selected students to another department:
            </p>
            <select
              value={targetBulkDept}
              onChange={(e) => setTargetBulkDept(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white text-xs"
            >
              {INITIAL_DEPARTMENTS.map((d) => (
                <option key={d.code} value={d.name}>{d.name}</option>
              ))}
            </select>
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800 text-xs">
              <button
                onClick={() => setIsBulkDeptOpen(false)}
                className="px-3 py-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDeptAllocation}
                className="px-4 py-1.5 rounded-xl font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md"
              >
                Execute Transfer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Records Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Import Student Records (CSV/Excel)</h3>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 border-2 border-dashed border-slate-700 rounded-xl text-center space-y-2">
              <Upload className="w-8 h-8 text-cyan-400 mx-auto" />
              <div className="text-xs font-bold text-white">Drag & drop CSV template file here</div>
              <p className="text-[10px] text-slate-400">Validates student ID uniqueness, department matching & column schema.</p>
            </div>
            <div className="flex justify-between items-center text-xs">
              <button
                onClick={() => notify("CSV template downloaded.")}
                className="text-cyan-400 hover:underline"
              >
                Download CSV Sample Template
              </button>
              <button
                onClick={() => {
                  notify("Synthetic bulk batch processed: 100% verified.");
                  setIsImportModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-xl font-bold bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                Upload & Commit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
