import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  UserCheck,
  Search,
  Filter,
  Plus,
  Edit3,
  Trash2,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  Building2,
  BookOpen,
  Award,
  Phone,
  Mail,
  MapPin,
  Calendar,
  X,
  AlertTriangle,
  Download,
  Upload,
  QrCode,
  List,
  Grid3X3,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Shield,
  Layers,
  CheckSquare,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  RefreshCw,
  Eye,
  Shuffle,
  ShieldAlert,
  GraduationCap,
  FileCheck,
  Printer,
  FileSpreadsheet,
  Copy,
  Check,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useToast } from "@/context/ToastContext";
import { useAuth } from "@/context/AuthContext";
import { identityRegistryService, INITIAL_DEPARTMENTS } from "@/services/identityRegistryService";
import type {
  FacultyMasterRecord,
  FacultyDesignation,
  FacultyStatus,
  FacultyType,
} from "@/types/identityRegistry.types";
import { FacultyProfileDrawer } from "./identity/FacultyProfileDrawer";
import { DigitalIdCardModal } from "./identity/DigitalIdCardModal";
import { QrVerificationModal } from "./identity/QrVerificationModal";
import { FacultyWorkloadModal } from "./identity/FacultyWorkloadModal";
import { FacultyDocumentsModal } from "./identity/FacultyDocumentsModal";
import { FacultyPrintableReportModal } from "./identity/FacultyPrintableReportModal";
import { FacultyDashboardStats } from "./identity/FacultyDashboardStats";
import { api } from "@/lib/api";

const ALL_DESIGNATIONS: FacultyDesignation[] = [
  "Professor",
  "Associate Professor",
  "Assistant Professor",
  "HOD",
  "Dean",
  "Lab Instructor",
  "Adjunct Faculty",
];

const ALL_CADRES: FacultyType[] = [
  "Regular Full-Time",
  "Adjunct / Visiting",
  "Emeritus",
  "Research Fellow",
];

const ALL_STATUSES: FacultyStatus[] = [
  "Active",
  "On Leave",
  "Sabbatical",
  "Resigned",
];

type SortField = "id" | "name" | "department" | "designation" | "experience" | "attendance" | "status" | "workload";

export function AdminFacultyDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();
  const { profile } = useAuth();
  const isAdmin = profile?.role === "admin";

  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [registryVersion, setRegistryVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [deptFilter, setDeptFilter] = useState("ALL");
  const [designationFilter, setDesignationFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [facultyTypeFilter, setFacultyTypeFilter] = useState("ALL");
  const [workloadFilter, setWorkloadFilter] = useState<"ALL" | "NORMAL" | "OVERLOADED" | "UNDERLOADED">("ALL");
  const [sortBy, setSortBy] = useState<SortField>("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [previewFaculty, setPreviewFaculty] = useState<FacultyMasterRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [idCardFaculty, setIdCardFaculty] = useState<FacultyMasterRecord | null>(null);
  const [isIdCardOpen, setIsIdCardOpen] = useState(false);
  const [isVerifierOpen, setIsVerifierOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Advanced feature modals: Workload, Documents, Report
  const [workloadFaculty, setWorkloadFaculty] = useState<FacultyMasterRecord | null>(null);
  const [isWorkloadOpen, setIsWorkloadOpen] = useState(false);
  const [documentsFaculty, setDocumentsFaculty] = useState<FacultyMasterRecord | null>(null);
  const [isDocumentsOpen, setIsDocumentsOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [copiedContact, setCopiedContact] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedContact(label);
    notify(`Copied ${label} to clipboard`);
    setTimeout(() => setCopiedContact(null), 2000);
  };

  // File import ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importingFile, setImportingFile] = useState<File | null>(null);

  // Active item for edit/delete
  const [activeFaculty, setActiveFaculty] = useState<FacultyMasterRecord | null>(null);

  // Form State for Add / Edit
  const initialFormState = {
    id: "",
    employeeNumber: "",
    fullName: "",
    email: "",
    phone: "+91 94401 ",
    gender: "Male" as "Male" | "Female" | "Other",
    designation: "Assistant Professor" as FacultyDesignation,
    department: "Computer Science and Engineering",
    qualification: "Ph.D in Computer Science",
    specialization: "Distributed Systems",
    cabin: "CSB-205",
    officeHours: "Mon-Wed 02:00 PM - 04:00 PM",
    experienceYears: 6,
    weeklyWorkloadHours: 16,
    maxWorkloadHours: 18,
    status: "Active" as FacultyStatus,
    facultyType: "Regular Full-Time" as FacultyType,
    joiningDate: new Date().toISOString().split("T")[0],
    avatarUrl: "",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Subscribe to registry updates so any change immediately triggers re-render
  useEffect(() => {
    const unsubscribe = identityRegistryService.subscribe(() => {
      setRegistryVersion((v) => v + 1);
    });
    return unsubscribe;
  }, []);

  // Sync with backend API on mount if available
  useEffect(() => {
    let isMounted = true;
    const syncWithBackend = async () => {
      try {
        const res = await api.admin.getFacultyList({ page: 1, limit: 100 });
        if (res.data?.records && res.data.records.length > 0 && isMounted) {
          // If backend has records, merge or verify
        }
      } catch {
        // Backend offline / demo mode fallback active
      }
    };
    syncWithBackend();
    return () => {
      isMounted = false;
    };
  }, []);

  // Query Faculty Data with safe dependencies
  const queryResult = useMemo(() => {
    void registryVersion;
    return identityRegistryService.getFaculty({
      search: searchTerm,
      department: deptFilter,
      designation: designationFilter,
      status: statusFilter,
      facultyType: facultyTypeFilter,
      workloadStatus: workloadFilter,
      page: currentPage,
      pageSize,
      sortBy,
      sortOrder,
    });
  }, [
    searchTerm,
    deptFilter,
    designationFilter,
    statusFilter,
    facultyTypeFilter,
    workloadFilter,
    currentPage,
    pageSize,
    sortBy,
    sortOrder,
    registryVersion,
  ]);

  const { records: facultyList, total: totalRecords, totalPages } = queryResult;

  // Active filter count
  const hasActiveFilters =
    searchTerm !== "" ||
    deptFilter !== "ALL" ||
    designationFilter !== "ALL" ||
    statusFilter !== "ALL" ||
    facultyTypeFilter !== "ALL" ||
    workloadFilter !== "ALL";

  // Clear all filters
  const handleClearFilters = () => {
    setSearchTerm("");
    setDeptFilter("ALL");
    setDesignationFilter("ALL");
    setStatusFilter("ALL");
    setFacultyTypeFilter("ALL");
    setWorkloadFilter("ALL");
    setCurrentPage(1);
    notify("Search and all filters reset to default.");
  };

  // Sort toggle handler
  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  // Selection handlers
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleSelectAllOnPage = () => {
    const pageIds = facultyList.map((f) => f.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  // Input Sanitizer helper
  const sanitize = (val: string) => val.trim().replace(/[<>]/g, "");

  // Form Validation
  const validateForm = (isEdit: boolean): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = "Institutional email address is required.";
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    const phoneRegex = /^[+0-9\s-]{7,20}$/;
    if (!formData.phone.trim()) {
      errors.phone = "Contact phone number is required.";
    } else if (!phoneRegex.test(formData.phone.trim())) {
      errors.phone = "Enter a valid phone number with country code.";
    }

    if (!formData.department) {
      errors.department = "Department assignment is required.";
    }

    if (!formData.qualification.trim()) {
      errors.qualification = "Academic qualification is required.";
    }

    if (formData.experienceYears < 0 || isNaN(formData.experienceYears)) {
      errors.experienceYears = "Experience must be a positive number.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Add Faculty
  const handleAddFaculty = () => {
    if (!isAdmin) {
      notify("Administrator privileges required to appoint faculty.");
      return;
    }

    if (!validateForm(false)) {
      notify("Please correct the errors before saving.");
      return;
    }

    try {
      const candidateId = formData.id.trim() ? sanitize(formData.id) : undefined;
      const avatar =
        formData.avatarUrl.trim() ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${candidateId || Date.now()}&backgroundColor=b6e3f4,c0aede`;

      const created = identityRegistryService.addFaculty({
        id: candidateId,
        fullName: sanitize(formData.fullName),
        email: sanitize(formData.email).toLowerCase(),
        phone: sanitize(formData.phone),
        gender: formData.gender,
        designation: formData.designation,
        department: formData.department,
        qualification: sanitize(formData.qualification),
        specialization: sanitize(formData.specialization),
        cabin: sanitize(formData.cabin),
        officeHours: sanitize(formData.officeHours),
        experienceYears: Number(formData.experienceYears) || 0,
        weeklyWorkloadHours: Number(formData.weeklyWorkloadHours) || 16,
        maxWorkloadHours: Number(formData.maxWorkloadHours) || 18,
        status: formData.status,
        facultyType: formData.facultyType,
        joiningDate: formData.joiningDate || new Date().toISOString().split("T")[0],
        avatarUrl: avatar,
        assignedSubjects: [{ code: "CS401", name: formData.specialization || "Computing", hoursPerWeek: 4 }],
        assignedCourses: ["B.Tech"],
        assignedClasses: ["CSE-3A", "CSE-4B"],
        mentorAllocation: { assignedMenteesCount: 15, menteeIds: [] },
        researchInterests: [formData.specialization || "Computer Science", "Engineering"],
        attendanceRate: 96,
        payroll: {
          salaryGrade: "Level 12 (₹1,01,500 - ₹1,67,400)",
          basicPay: 101500,
          allowances: 34500,
          deductions: 18200,
          netSalary: 117800,
          panNumber: "ABCDE1234F",
          bankAccountNumber: "50100987654321",
        },
        leaveBalance: { casual: 8, earned: 24, sick: 10, duty: 12 },
        publications: [],
        performanceRating: 4.8,
        activityHistory: [
          { event: "Department Faculty Orientation", role: "Attendee", date: new Date().toISOString().split("T")[0] },
        ],
      });

      // Also fire background sync with API
      api.admin.createFaculty({
        fullName: created.fullName,
        email: created.email,
        phone: created.phone,
        employeeId: created.employeeNumber,
        designation: created.designation,
        department: created.department,
        qualification: created.qualification,
        specialization: created.specialization,
        experienceYears: created.experienceYears,
        joiningDate: created.joiningDate,
        status: created.status,
      }).catch(() => {});

      notify(`Faculty record for ${created.fullName} (${created.id}) created successfully.`);
      setIsAddModalOpen(false);
      setFormData(initialFormState);
      setFormErrors({});
      setCurrentPage(1);
    } catch (err: any) {
      notify(err.message || "Failed to create faculty record.");
    }
  };

  // Edit Faculty
  const handleEditFaculty = () => {
    if (!isAdmin) {
      notify("Administrator privileges required to update faculty records.");
      return;
    }

    if (!activeFaculty) return;
    if (!validateForm(true)) {
      notify("Please correct the errors before updating.");
      return;
    }

    try {
      const updated = identityRegistryService.updateFaculty(activeFaculty.id, {
        fullName: sanitize(formData.fullName),
        email: sanitize(formData.email).toLowerCase(),
        phone: sanitize(formData.phone),
        gender: formData.gender,
        designation: formData.designation,
        department: formData.department,
        qualification: sanitize(formData.qualification),
        specialization: sanitize(formData.specialization),
        cabin: sanitize(formData.cabin),
        officeHours: sanitize(formData.officeHours),
        experienceYears: Number(formData.experienceYears) || 0,
        weeklyWorkloadHours: Number(formData.weeklyWorkloadHours) || 16,
        maxWorkloadHours: Number(formData.maxWorkloadHours) || 18,
        status: formData.status,
        facultyType: formData.facultyType,
        joiningDate: formData.joiningDate,
        avatarUrl: formData.avatarUrl.trim() || activeFaculty.avatarUrl,
      });

      if (updated) {
        // Sync with API
        api.admin.updateFaculty(activeFaculty.id, {
          fullName: updated.fullName,
          email: updated.email,
          phone: updated.phone,
          designation: updated.designation,
          department: updated.department,
          qualification: updated.qualification,
          status: updated.status,
        }).catch(() => {});

        notify(`Faculty profile for ${updated.fullName} (${updated.id}) updated successfully.`);
        setIsEditModalOpen(false);
        setActiveFaculty(null);
        setFormErrors({});
      }
    } catch (err: any) {
      notify(err.message || "Failed to update faculty record.");
    }
  };

  // Delete Faculty
  const handleDeleteFaculty = () => {
    if (!isAdmin) {
      notify("Administrator privileges required to delete faculty records.");
      return;
    }

    if (!activeFaculty) return;
    const id = activeFaculty.id;
    const name = activeFaculty.fullName;
    const success = identityRegistryService.deleteFaculty(id);

    if (success) {
      // Sync with API
      api.admin.deleteFaculty(id).catch(() => {});
      notify(`Faculty record for ${name} (${id}) permanently deleted.`);
      setIsDeleteModalOpen(false);
      setActiveFaculty(null);
      setSelectedIds((prev) => prev.filter((i) => i !== id));
    } else {
      notify(`Unable to delete faculty record ${id}.`);
    }
  };

  // Bulk Delete
  const handleBulkDelete = () => {
    if (!isAdmin) {
      notify("Administrator privileges required for bulk deletion.");
      return;
    }

    let deletedCount = 0;
    for (const id of selectedIds) {
      if (identityRegistryService.deleteFaculty(id)) {
        deletedCount++;
        api.admin.deleteFaculty(id).catch(() => {});
      }
    }
    notify(`Permanently deleted ${deletedCount} faculty records.`);
    setSelectedIds([]);
    setIsBulkDeleteModalOpen(false);
  };

  // Real-time duplicate detection
  const duplicateIdWarning = useMemo(() => {
    void registryVersion;
    if (!formData.id.trim()) return null;
    const cleanId = formData.id.trim().toLowerCase();
    const match = identityRegistryService
      .getFaculty({ pageSize: 10000 })
      .records.find(
        (f) => f.id.toLowerCase() === cleanId && f.id !== activeFaculty?.id
      );
    return match
      ? `Faculty ID "${formData.id}" is already assigned to ${match.fullName} (${match.department})`
      : null;
  }, [formData.id, activeFaculty, registryVersion]);

  const duplicateEmailWarning = useMemo(() => {
    void registryVersion;
    if (!formData.email.trim()) return null;
    const cleanEmail = formData.email.trim().toLowerCase();
    const match = identityRegistryService
      .getFaculty({ pageSize: 10000 })
      .records.find(
        (f) => (f.email || "").toLowerCase() === cleanEmail && f.id !== activeFaculty?.id
      );
    return match
      ? `Email "${formData.email}" is already registered to ${match.fullName} (${match.id})`
      : null;
  }, [formData.email, activeFaculty, registryVersion]);

  // Export to Excel-compatible CSV with UTF-8 BOM
  const handleExportExcel = () => {
    const all = identityRegistryService.getFaculty({
      search: searchTerm,
      department: deptFilter,
      designation: designationFilter,
      status: statusFilter,
      facultyType: facultyTypeFilter,
      workloadStatus: workloadFilter,
      pageSize: 10000,
    }).records;

    const headers = [
      "Faculty ID",
      "Employee Number",
      "Full Name",
      "Email Address",
      "Phone Number",
      "Department",
      "Designation",
      "Qualification",
      "Specialization",
      "Experience Years",
      "Joining Date",
      "Employment Status",
      "Faculty Cadre",
      "Cabin Location",
      "Office Consultation Hours",
      "Weekly Workload Hours",
      "Max Workload Ceiling",
      "Attendance Rate %",
    ];

    const escapeCsv = (str: any) => `"${String(str ?? "").replace(/"/g, '""')}"`;

    const rows = all.map((f) => [
      f.id,
      f.employeeNumber || "N/A",
      escapeCsv(f.fullName),
      f.email,
      f.phone || "N/A",
      escapeCsv(f.department),
      escapeCsv(f.designation),
      escapeCsv(f.qualification),
      escapeCsv(f.specialization),
      f.experienceYears ?? 0,
      f.joiningDate || "N/A",
      f.status,
      f.facultyType,
      escapeCsv(f.cabin),
      escapeCsv(f.officeHours),
      f.weeklyWorkloadHours ?? 16,
      f.maxWorkloadHours ?? 18,
      f.attendanceRate ?? 95,
    ]);

    // Prepend UTF-8 BOM (\uFEFF)
    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `SmartCampus_Faculty_Excel_Master_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify(`Exported ${all.length} faculty records to Excel format.`);
  };

  // Export to CSV with active filters
  const handleExportCSV = () => {
    const all = identityRegistryService.getFaculty({
      search: searchTerm,
      department: deptFilter,
      designation: designationFilter,
      status: statusFilter,
      facultyType: facultyTypeFilter,
      pageSize: 10000,
    }).records;

    const headers = [
      "Faculty ID",
      "Employee Number",
      "Full Name",
      "Email Address",
      "Phone Number",
      "Department",
      "Designation",
      "Qualification",
      "Specialization",
      "Experience Years",
      "Joining Date",
      "Employment Status",
      "Faculty Cadre",
      "Cabin Location",
      "Office Consultation Hours",
      "Workload Hours/Week",
      "Duty Attendance Rate %",
    ];

    const escapeCsv = (str: any) => `"${String(str ?? "").replace(/"/g, '""')}"`;

    const rows = all.map((f) => [
      f.id,
      f.employeeNumber || "N/A",
      escapeCsv(f.fullName),
      f.email,
      f.phone || "N/A",
      escapeCsv(f.department),
      escapeCsv(f.designation),
      escapeCsv(f.qualification),
      escapeCsv(f.specialization),
      f.experienceYears ?? 0,
      f.joiningDate || "N/A",
      f.status,
      f.facultyType,
      escapeCsv(f.cabin),
      escapeCsv(f.officeHours),
      f.weeklyWorkloadHours ?? 16,
      f.attendanceRate ?? 95,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SmartCampus_Faculty_Registry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify(`Exported ${all.length} faculty records to CSV.`);
  };

  // Download Sample CSV Template
  const handleDownloadTemplate = () => {
    const templateHeaders = [
      "Full Name",
      "Email Address",
      "Phone Number",
      "Department",
      "Designation",
      "Qualification",
      "Specialization",
      "Experience Years",
      "Joining Date",
      "Employment Status",
      "Faculty Cadre",
      "Cabin Location",
    ];

    const sampleRows = [
      [
        '"Dr. Rajesh Sharma"',
        "rajesh.sharma@smartcampus.edu",
        "+91 94401 23456",
        '"Computer Science and Engineering"',
        '"Professor"',
        '"Ph.D in AI & Robotics"',
        '"Artificial Intelligence"',
        12,
        "2018-06-15",
        "Active",
        '"Regular Full-Time"',
        '"CSB-301"',
      ],
      [
        '"Dr. Priya Sundaram"',
        "priya.sundaram@smartcampus.edu",
        "+91 94401 78901",
        '"Electronics and Communication Engineering"',
        '"Associate Professor"',
        '"Ph.D in VLSI Design"',
        '"Embedded Systems"',
        8,
        "2020-08-20",
        "Active",
        '"Regular Full-Time"',
        '"EC-104"',
      ],
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [templateHeaders.join(","), ...sampleRows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SmartCampus_Faculty_Import_Template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    notify("Sample CSV template downloaded successfully.");
  };

  // Process Real CSV File Import
  const handleCommitImport = async () => {
    if (!importingFile) {
      notify("Please select a valid CSV file to import.");
      return;
    }

    try {
      const text = await importingFile.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        notify("The uploaded CSV file contains no data rows.");
        return;
      }

      // Simple CSV row parser handling quotes
      const parseCsvLine = (line: string): string[] => {
        const result: string[] = [];
        let cur = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
          const char = line[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === "," && !inQuotes) {
            result.push(cur.trim());
            cur = "";
          } else {
            cur += char;
          }
        }
        result.push(cur.trim());
        return result.map((r) => r.replace(/^"(.*)"$/, "$1").replace(/""/g, '"'));
      };

      const dataRows = lines.slice(1);
      let successCount = 0;
      let duplicateCount = 0;
      let errorCount = 0;

      for (const rowStr of dataRows) {
        const cols = parseCsvLine(rowStr);
        if (cols.length < 2) continue;

        const fullName = cols[0]?.trim();
        const email = cols[1]?.trim().toLowerCase();
        const phone = cols[2]?.trim() || "+91 94401 00000";
        const department = cols[3]?.trim() || "Computer Science and Engineering";
        const designation = (cols[4]?.trim() as FacultyDesignation) || "Assistant Professor";
        const qualification = cols[5]?.trim() || "Ph.D in Engineering";
        const specialization = cols[6]?.trim() || "Information Technology";
        const experienceYears = Number(cols[7]) || 4;
        const joiningDate = cols[8]?.trim() || new Date().toISOString().split("T")[0];
        const status = (cols[9]?.trim() as FacultyStatus) || "Active";
        const facultyType = (cols[10]?.trim() as FacultyType) || "Regular Full-Time";
        const cabin = cols[11]?.trim() || "Faculty Block A";

        if (!fullName || !email) {
          errorCount++;
          continue;
        }

        try {
          identityRegistryService.addFaculty({
            fullName,
            email,
            phone,
            department,
            designation,
            qualification,
            specialization,
            experienceYears,
            joiningDate,
            status,
            facultyType,
            cabin,
            officeHours: "Mon-Wed 02:00 PM - 04:00 PM",
            weeklyWorkloadHours: 16,
            gender: "Male",
          });
          successCount++;
        } catch (err: any) {
          if (err.message && err.message.includes("already registered")) {
            duplicateCount++;
          } else {
            errorCount++;
          }
        }
      }

      notify(
        `Import complete: ${successCount} faculty imported, ${duplicateCount} duplicates skipped${
          errorCount > 0 ? `, ${errorCount} invalid rows` : ""
        }.`
      );
      setIsImportModalOpen(false);
      setImportingFile(null);
      setCurrentPage(1);
    } catch (err: any) {
      notify(`Import failed: ${err.message}`);
    }
  };

  // Open Edit Modal with faculty details
  const openEditModal = (fac: FacultyMasterRecord) => {
    setActiveFaculty(fac);
    setFormData({
      id: fac.id,
      employeeNumber: fac.employeeNumber || "",
      fullName: fac.fullName,
      email: fac.email,
      phone: fac.phone || "",
      gender: fac.gender || "Male",
      designation: fac.designation,
      department: fac.department,
      qualification: fac.qualification || "Ph.D",
      specialization: fac.specialization || "General",
      cabin: fac.cabin || "CSB-201",
      officeHours: fac.officeHours || "Mon-Wed 02:00 PM - 04:00 PM",
      experienceYears: fac.experienceYears ?? 5,
      weeklyWorkloadHours: fac.weeklyWorkloadHours ?? 16,
      maxWorkloadHours: fac.maxWorkloadHours ?? 18,
      status: fac.status || "Active",
      facultyType: fac.facultyType || "Regular Full-Time",
      joiningDate: fac.joiningDate || new Date().toISOString().split("T")[0],
      avatarUrl: fac.avatarUrl || "",
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  // Open Add Modal
  const openAddModal = () => {
    setActiveFaculty(null);
    setFormData({
      ...initialFormState,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=FAC${Date.now()}&backgroundColor=b6e3f4,c0aede`,
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  return (
    <div className="space-y-5 animate-fade-in text-slate-100">
      {/* Security Banner if non-admin */}
      {!isAdmin && (
        <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-950/20 flex items-center space-x-3 text-xs text-amber-200">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="font-bold">Read-Only Administrative View:</span> You are viewing the Faculty Directory in
            inquiry mode. Creating, editing, or deleting faculty records requires Administrator clearance.
          </div>
        </div>
      )}

      {/* Top Header Card */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-slate-900/50 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-900/30">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5 flex-wrap">
                <h2 className="text-base font-extrabold text-white">Faculty & Staff HR Master Directory</h2>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {totalRecords.toLocaleString()} REGISTERED
                </span>
                {hasActiveFilters && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    FILTERED
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Institutional faculty master records, departmental cadre allocations, academic workloads & credentials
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
                viewMode === "table" ? "bg-emerald-500/20 text-emerald-300 font-bold" : "text-slate-400 hover:text-white"
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "grid" ? "bg-emerald-500/20 text-emerald-300 font-bold" : "text-slate-400 hover:text-white"
              }`}
              title="Grid Cards View"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setIsVerifierOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Scan QR Code or Token"
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-400" />
            <span>Verify QR</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Export Filtered Records to CSV"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>CSV</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Export Records to Excel (.xlsx/.csv)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Excel</span>
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Generate Official Printable Faculty Report (PDF)"
          >
            <Printer className="w-3.5 h-3.5 text-purple-400" />
            <span>PDF Report</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 transition"
              title="Import Records from CSV"
            >
              <Upload className="w-3.5 h-3.5 text-purple-400" />
              <span>Import</span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={openAddModal}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-900/30 transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Faculty</span>
            </button>
          )}
        </div>
      </div>

      {/* Advanced Faculty Dashboard with KPIs and Department-wise Roster */}
      <FacultyDashboardStats
        totalRecords={totalRecords}
        selectedDepartment={deptFilter}
        onSelectDepartment={(deptName) => {
          setDeptFilter(deptName);
          setCurrentPage(1);
        }}
      />

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/40 space-y-3 shadow-lg">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by faculty name, ID (FAC2026...), employee no, email, department, cabin..."
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border bg-slate-950/60 border-slate-800 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white p-0.5"
                title="Clear Search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Clear Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition shrink-0"
              title="Reset all search queries and dropdown filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Dropdowns Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
          {/* Department Filter */}
          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="ALL">All Departments (12)</option>
            {INITIAL_DEPARTMENTS.map((d) => (
              <option key={d.code} value={d.name}>
                {d.code} - {d.name}
              </option>
            ))}
          </select>

          {/* Designation Filter */}
          <select
            value={designationFilter}
            onChange={(e) => {
              setDesignationFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="ALL">All Designations</option>
            {ALL_DESIGNATIONS.map((desig) => (
              <option key={desig} value={desig}>
                {desig}
              </option>
            ))}
          </select>

          {/* Cadre Filter */}
          <select
            value={facultyTypeFilter}
            onChange={(e) => {
              setFacultyTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="ALL">All Cadres</option>
            {ALL_CADRES.map((cadre) => (
              <option key={cadre} value={cadre}>
                {cadre}
              </option>
            ))}
          </select>

          {/* Employment Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="ALL">All Status</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          {/* Workload Status Filter */}
          <select
            value={workloadFilter}
            onChange={(e) => {
              setWorkloadFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="ALL">All Workloads</option>
            <option value="NORMAL">Optimal Load (12-18h)</option>
            <option value="OVERLOADED">Overloaded (&gt;18h)</option>
            <option value="UNDERLOADED">Under-allocated (&lt;12h)</option>
          </select>

          {/* Sort Field */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortField);
              setCurrentPage(1);
            }}
            className="p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 truncate"
          >
            <option value="id">Sort: ID</option>
            <option value="name">Sort: Full Name</option>
            <option value="department">Sort: Department</option>
            <option value="designation">Sort: Designation</option>
            <option value="experience">Sort: Experience</option>
            <option value="workload">Sort: Workload Hours</option>
            <option value="attendance">Sort: Attendance</option>
            <option value="status">Sort: Status</option>
          </select>

          {/* Sort Direction Toggle */}
          <button
            onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
            className="flex items-center justify-center space-x-1 p-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title={`Sort order: ${sortOrder === "asc" ? "Ascending (click for Descending)" : "Descending (click for Ascending)"}`}
          >
            {sortOrder === "asc" ? (
              <>
                <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ascending</span>
              </>
            ) : (
              <>
                <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
                <span>Descending</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bulk Operations Toolbar */}
      {selectedIds.length > 0 && (
        <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3 text-xs animate-fade-in shadow-lg">
          <div className="flex items-center space-x-2 text-emerald-300 font-bold">
            <CheckSquare className="w-4 h-4" />
            <span>{selectedIds.length} faculty selected</span>
          </div>

          <div className="flex items-center space-x-2 flex-wrap">
            {isAdmin && (
              <>
                <button
                  onClick={() => {
                    identityRegistryService.bulkUpdateFaculty(selectedIds, { status: "Active" });
                    notify(`Marked ${selectedIds.length} faculty as Active.`);
                    setSelectedIds([]);
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition shadow-sm"
                >
                  Mark Active
                </button>
                <button
                  onClick={() => {
                    identityRegistryService.bulkUpdateFaculty(selectedIds, { status: "On Leave" });
                    notify(`Marked ${selectedIds.length} faculty as On Leave.`);
                    setSelectedIds([]);
                  }}
                  className="px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold transition shadow-sm"
                >
                  Mark On Leave
                </button>
                <button
                  onClick={() => setIsBulkDeleteModalOpen(true)}
                  className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition shadow-sm"
                >
                  Delete Selected
                </button>
              </>
            )}
            <button
              onClick={() => setSelectedIds([])}
              className="px-3 py-1 rounded-lg border border-slate-700 text-slate-400 hover:text-white transition"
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
            <table className="w-full text-left text-xs min-w-[950px]">
              <thead className="bg-slate-950/70 text-slate-400 text-[10.5px] uppercase font-bold tracking-wider border-b border-slate-800 select-none">
                <tr>
                  <th className="py-3 px-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={facultyList.length > 0 && facultyList.every((f) => selectedIds.includes(f.id))}
                      onChange={handleSelectAllOnPage}
                      className="rounded border-slate-700 text-emerald-500 focus:ring-0 focus:ring-offset-0 bg-slate-900"
                    />
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("id")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Faculty ID & Emp</span>
                      {sortBy === "id" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("name")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Full Name</span>
                      {sortBy === "name" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("department")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Department</span>
                      {sortBy === "department" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("designation")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Designation</span>
                      {sortBy === "designation" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th className="py-3 px-4">Qualification</th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("experience")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Experience</span>
                      {sortBy === "experience" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("workload")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Workload</span>
                      {sortBy === "workload" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th
                    className="py-3 px-4 cursor-pointer hover:text-white transition"
                    onClick={() => handleSort("status")}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      {sortBy === "status" &&
                        (sortOrder === "asc" ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-cyan-400" />)}
                    </div>
                  </th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {facultyList.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-16 text-center text-slate-400">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800/60 flex items-center justify-center text-slate-500">
                          <UserCheck className="w-6 h-6" />
                        </div>
                        <div className="text-sm font-bold text-slate-200">
                          {hasActiveFilters ? "No matching faculty found" : "Faculty Directory is empty"}
                        </div>
                        <p className="text-xs text-slate-400 max-w-sm">
                          {hasActiveFilters
                            ? "Try broadening your search term or clearing the active department and status filters."
                            : "No faculty members have been registered in the identity master yet."}
                        </p>
                        {hasActiveFilters ? (
                          <button
                            onClick={handleClearFilters}
                            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
                          >
                            Reset All Filters
                          </button>
                        ) : isAdmin ? (
                          <button
                            onClick={openAddModal}
                            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
                          >
                            Appoint First Faculty Member
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ) : (
                  facultyList.map((fac) => {
                    const isSelected = selectedIds.includes(fac.id);
                    const fallbackImg = `https://api.dicebear.com/7.x/avataaars/svg?seed=${fac.id}&backgroundColor=b6e3f4,c0aede`;

                    return (
                      <tr
                        key={fac.id}
                        className={`hover:bg-slate-800/40 transition group cursor-pointer ${
                          isSelected ? "bg-emerald-950/20" : ""
                        }`}
                        onClick={() => {
                          setPreviewFaculty(fac);
                          setIsDrawerOpen(true);
                        }}
                      >
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(fac.id)}
                            className="rounded border-slate-700 text-emerald-500 focus:ring-0 focus:ring-offset-0 bg-slate-900"
                          />
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span className="font-extrabold text-emerald-400 block">{fac.id}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{fac.employeeNumber || "N/A"}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2.5">
                            <img
                              src={fac.avatarUrl || fallbackImg}
                              alt={fac.fullName}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = fallbackImg;
                              }}
                              className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 shrink-0 object-cover"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-white block truncate">{fac.fullName}</span>
                              <span className="text-[10px] text-slate-400 font-mono block truncate">{fac.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-200">
                          <span className="block truncate max-w-[170px]">{fac.department}</span>
                          <span className="text-[10px] text-slate-500 block truncate">{fac.specialization || "General"}</span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-cyan-300">
                          {fac.designation}
                        </td>
                        <td className="py-3 px-4 text-slate-300 font-mono text-[11px]">
                          {fac.qualification || "Ph.D"}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {fac.experienceYears ?? 0} Yrs
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                          {fac.weeklyWorkloadHours ?? 16} Hrs/Wk
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                              fac.status === "Active"
                                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                : fac.status === "On Leave"
                                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                : fac.status === "Sabbatical"
                                ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                                : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                            }`}
                          >
                            {fac.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => {
                                setPreviewFaculty(fac);
                                setIsDrawerOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                              title="View Full Profile"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setWorkloadFaculty(fac);
                                setIsWorkloadOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition"
                              title="Manage Academic Workload"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setDocumentsFaculty(fac);
                                setIsDocumentsOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-purple-400 hover:bg-slate-800 transition"
                              title="Credentials & Documents"
                            >
                              <FileCheck className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setIdCardFaculty(fac);
                                setIsIdCardOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition"
                              title="Generate Digital ID Card"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                            </button>
                            {isAdmin && (
                              <button
                                onClick={() => openEditModal(fac)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition"
                                title="Edit Record"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {isAdmin && (
                              <button
                                onClick={() => {
                                  setActiveFaculty(fac);
                                  setIsDeleteModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                                title="Delete Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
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
          {facultyList.length === 0 ? (
            <div className="col-span-full py-16 text-center text-slate-400 border border-slate-800 rounded-2xl bg-slate-900/40">
              <div className="flex flex-col items-center justify-center space-y-3">
                <UserCheck className="w-8 h-8 text-slate-500" />
                <div className="text-sm font-bold text-slate-200">No matching faculty found</div>
                <p className="text-xs text-slate-400 max-w-sm">
                  Try adjusting your search criteria or resetting filters.
                </p>
                {hasActiveFilters && (
                  <button
                    onClick={handleClearFilters}
                    className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
                  >
                    Reset All Filters
                  </button>
                )}
              </div>
            </div>
          ) : (
            facultyList.map((fac) => {
              const isSelected = selectedIds.includes(fac.id);
              const fallbackImg = `https://api.dicebear.com/7.x/avataaars/svg?seed=${fac.id}&backgroundColor=b6e3f4,c0aede`;

              const workloadPct = Math.min(
                Math.round(((fac.weeklyWorkloadHours || 16) / (fac.maxWorkloadHours || 18)) * 100),
                120
              );
              const isOverloaded = (fac.weeklyWorkloadHours || 0) > (fac.maxWorkloadHours || 18);

              return (
                <div
                  key={fac.id}
                  onClick={() => {
                    setPreviewFaculty(fac);
                    setIsDrawerOpen(true);
                  }}
                  className={`p-5 rounded-2xl border transition cursor-pointer space-y-4 relative shadow-lg group hover:shadow-emerald-950/20 ${
                    isSelected
                      ? "border-emerald-500/80 bg-emerald-950/25 ring-1 ring-emerald-500/50"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900/80"
                  }`}
                >
                  {/* Top Header Row with Checkbox & Status Pill */}
                  <div className="flex items-center justify-between" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelect(fac.id)}
                        className="rounded border-slate-700 text-emerald-500 focus:ring-0 focus:ring-offset-0 bg-slate-950"
                      />
                      <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                        {fac.id}
                      </span>
                    </div>

                    <span
                      className={`text-[9.5px] px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center space-x-1 ${
                        fac.status === "Active"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : fac.status === "On Leave"
                          ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                          : fac.status === "Sabbatical"
                          ? "bg-purple-500/15 text-purple-300 border border-purple-500/30"
                          : "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        fac.status === "Active" ? "bg-emerald-400" : fac.status === "On Leave" ? "bg-amber-400" : "bg-purple-400"
                      }`} />
                      <span>{fac.status}</span>
                    </span>
                  </div>

                  {/* Profile Details: Avatar & Full Name */}
                  <div className="flex items-start space-x-3.5">
                    <img
                      src={fac.avatarUrl || fallbackImg}
                      alt={fac.fullName}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = fallbackImg;
                      }}
                      className="w-13 h-13 rounded-2xl bg-slate-950 border border-slate-700/80 shrink-0 object-cover shadow-md group-hover:border-emerald-500/40 transition"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-extrabold text-white text-sm truncate group-hover:text-emerald-300 transition">
                        {fac.fullName}
                      </h4>
                      <div className="text-xs font-semibold text-cyan-300 truncate mt-0.5">
                        {fac.designation}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate flex items-center space-x-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate">{fac.department}</span>
                      </div>
                    </div>
                  </div>

                  {/* Qualification & Experience Badges */}
                  <div className="flex items-center space-x-2 text-[10px]">
                    <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-medium truncate flex-1" title={fac.qualification}>
                      🎓 {fac.qualification || "Ph.D"}
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 font-mono font-bold shrink-0">
                      ⏱ {fac.experienceYears ?? 0} Yrs Exp
                    </span>
                  </div>

                  {/* Workload Progress Bar */}
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-medium flex items-center space-x-1">
                        <BookOpen className="w-3 h-3 text-emerald-400" />
                        <span>Teaching Load</span>
                      </span>
                      <span className="font-mono font-bold text-white">
                        {fac.weeklyWorkloadHours ?? 16} / {fac.maxWorkloadHours ?? 18} Hrs
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isOverloaded
                            ? "bg-rose-500"
                            : workloadPct >= 80
                            ? "bg-emerald-500"
                            : "bg-cyan-500"
                        }`}
                        style={{ width: `${Math.min(workloadPct, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Contact Row (Email, Phone, Cabin) */}
                  <div className="space-y-1 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 truncate max-w-[200px]" title={fac.email}>
                        <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate font-mono text-[10.5px] text-slate-300">{fac.email}</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(fac.email, "email")}
                        className="text-slate-500 hover:text-white p-0.5"
                        title="Copy Email"
                      >
                        {copiedContact === "email" ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1.5 truncate">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="truncate text-slate-400">{fac.cabin || "Block CSB"}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        {fac.phone ? fac.phone.slice(-10) : "N/A"}
                      </span>
                    </div>
                  </div>

                  {/* Actions Toolbar */}
                  <div
                    className="flex items-center justify-between pt-2.5 border-t border-slate-800 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => {
                          setPreviewFaculty(fac);
                          setIsDrawerOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 font-semibold border border-slate-800 transition text-[11px]"
                      >
                        Profile
                      </button>

                      <button
                        onClick={() => {
                          setWorkloadFaculty(fac);
                          setIsWorkloadOpen(true);
                        }}
                        className="px-2 py-1 rounded-lg text-cyan-300 hover:text-white hover:bg-cyan-500/10 font-semibold border border-cyan-800/40 transition text-[11px]"
                        title="Workload Allocation"
                      >
                        Workload
                      </button>

                      <button
                        onClick={() => {
                          setDocumentsFaculty(fac);
                          setIsDocumentsOpen(true);
                        }}
                        className="px-2 py-1 rounded-lg text-purple-300 hover:text-white hover:bg-purple-500/10 font-semibold border border-purple-800/40 transition text-[11px]"
                        title="Verified Documents"
                      >
                        Docs
                      </button>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        onClick={() => {
                          setIdCardFaculty(fac);
                          setIsIdCardOpen(true);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition"
                        title="Digital ID Card"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                      {isAdmin && (
                        <button
                          onClick={() => openEditModal(fac)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() => {
                            setActiveFaculty(fac);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl border border-slate-800 bg-slate-900/40 text-xs text-slate-400 shadow-md">
        <div>
          Showing page <span className="font-bold text-white">{currentPage}</span> of{" "}
          <span className="font-bold text-white">{totalPages}</span> ({totalRecords.toLocaleString()} total faculty records)
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value={10}>10 per page</option>
            <option value={15}>15 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>

          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 disabled:opacity-30 hover:text-white transition"
            title="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Quick Page Indicator / Direct Jump */}
          <span className="font-mono text-xs px-2 text-slate-300">
            {currentPage} / {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 disabled:opacity-30 hover:text-white transition"
            title="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 13-Tab Profile Drawer */}
      <FacultyProfileDrawer
        faculty={previewFaculty}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onEdit={(fac) => openEditModal(fac)}
      />

      {/* Digital ID Card Modal */}
      <DigitalIdCardModal
        faculty={idCardFaculty || undefined}
        isOpen={isIdCardOpen}
        onClose={() => setIsIdCardOpen(false)}
        onOpenVerifier={() => {
          setIsVerifierOpen(true);
        }}
      />

      {/* QR Verifier Modal */}
      <QrVerificationModal
        isOpen={isVerifierOpen}
        onClose={() => setIsVerifierOpen(false)}
      />

      {/* Add Faculty Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>Appoint New Faculty Member</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Register credentialed academic staff in the Master Identity Registry
                </p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Avatar Preview & Shuffle */}
            <div className="flex items-center space-x-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <img
                src={formData.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=new&backgroundColor=b6e3f4,c0aede`}
                alt="Avatar Preview"
                className="w-14 h-14 rounded-xl border border-emerald-500/40 bg-slate-900 object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <label className="text-[10px] text-slate-400 font-semibold uppercase block">Profile Image URL</label>
                <div className="flex items-center space-x-2 mt-1">
                  <input
                    type="url"
                    value={formData.avatarUrl}
                    onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                    placeholder="https://... or auto-generated Dicebear avatar"
                    className="flex-1 p-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const seed = `FAC_${Date.now()}`;
                      setFormData({
                        ...formData,
                        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,ffd5dc`,
                      });
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition shrink-0"
                    title="Randomize Avatar"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Shuffle</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Faculty ID (Optional Override) */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Faculty ID (Optional Override)</label>
                <input
                  type="text"
                  placeholder="Leave blank to auto-generate (FAC2026...)"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white font-mono focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    duplicateIdWarning ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {duplicateIdWarning && (
                  <p className="text-[10px] text-rose-400 flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>{duplicateIdWarning}</span>
                  </p>
                )}
              </div>

              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Full Name <span className="text-rose-400">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Dr. A. Vishwanath"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    formErrors.fullName ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {formErrors.fullName && <p className="text-[10px] text-rose-400">{formErrors.fullName}</p>}
              </div>

              {/* Institutional Email */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Institutional Email <span className="text-rose-400">*</span></label>
                <input
                  type="email"
                  placeholder="vishwanath@smartcampus.edu"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    formErrors.email || duplicateEmailWarning ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {duplicateEmailWarning ? (
                  <p className="text-[10px] text-rose-400 flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>{duplicateEmailWarning}</span>
                  </p>
                ) : formErrors.email ? (
                  <p className="text-[10px] text-rose-400">{formErrors.email}</p>
                ) : null}
              </div>

              {/* Phone Number */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Contact Phone <span className="text-rose-400">*</span></label>
                <input
                  type="tel"
                  placeholder="+91 94401 23456"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    formErrors.phone ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {formErrors.phone && <p className="text-[10px] text-rose-400">{formErrors.phone}</p>}
              </div>

              {/* Department */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Department <span className="text-rose-400">*</span></label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {INITIAL_DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.name}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Designation */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Designation <span className="text-rose-400">*</span></label>
                <select
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value as FacultyDesignation })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {ALL_DESIGNATIONS.map((desig) => (
                    <option key={desig} value={desig}>
                      {desig}
                    </option>
                  ))}
                </select>
              </div>

              {/* Academic Qualification */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Academic Qualification <span className="text-rose-400">*</span></label>
                <input
                  type="text"
                  placeholder="e.g. Ph.D in Computer Science, M.Tech"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 ${
                    formErrors.qualification ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {formErrors.qualification && <p className="text-[10px] text-rose-400">{formErrors.qualification}</p>}
              </div>

              {/* Specialization */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Core Specialization</label>
                <input
                  type="text"
                  placeholder="e.g. Machine Learning, Cloud Architecture"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Experience Years */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Teaching Experience (Years)</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={formData.experienceYears}
                  onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Joining Date */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Official Joining Date</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Employment Status */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Employment Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as FacultyStatus })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cadre / Faculty Type */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Faculty Cadre</label>
                <select
                  value={formData.facultyType}
                  onChange={(e) => setFormData({ ...formData, facultyType: e.target.value as FacultyType })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  {ALL_CADRES.map((cadre) => (
                    <option key={cadre} value={cadre}>
                      {cadre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cabin Location */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Cabin Location</label>
                <input
                  type="text"
                  placeholder="e.g. CSB-205, Block 4"
                  value={formData.cabin}
                  onChange={(e) => setFormData({ ...formData, cabin: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Office Consultation Hours */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-slate-400 font-medium">Office Consultation Hours</label>
                <input
                  type="text"
                  placeholder="e.g. Mon-Wed 02:00 PM - 04:00 PM"
                  value={formData.officeHours}
                  onChange={(e) => setFormData({ ...formData, officeHours: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!!duplicateIdWarning || !!duplicateEmailWarning}
                onClick={handleAddFaculty}
                className="px-5 py-2 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md shadow-emerald-900/40 transition active:scale-95"
              >
                Appoint Faculty Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Faculty Modal */}
      {isEditModalOpen && activeFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-2xl p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Edit3 className="w-4 h-4 text-cyan-400" />
                  <span>Edit Faculty Profile — {activeFaculty.fullName}</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  ID: {activeFaculty.id} • Emp: {activeFaculty.employeeNumber || "N/A"}
                </p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Avatar Preview */}
            <div className="flex items-center space-x-4 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <img
                src={formData.avatarUrl || activeFaculty.avatarUrl}
                alt="Avatar"
                className="w-14 h-14 rounded-xl border border-cyan-500/40 bg-slate-900 object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <label className="text-[10px] text-slate-400 font-semibold uppercase block">Profile Image URL</label>
                <div className="flex items-center space-x-2 mt-1">
                  <input
                    type="url"
                    value={formData.avatarUrl}
                    onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                    placeholder="https://..."
                    className="flex-1 p-1.5 text-xs rounded-lg border border-slate-800 bg-slate-900 text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const seed = `FAC_${Date.now()}`;
                      setFormData({
                        ...formData,
                        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,ffd5dc`,
                      });
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition shrink-0"
                    title="Change Avatar"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Change</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Fields Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {/* Faculty ID (Disabled to preserve identity) */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Faculty ID (Immutable)</label>
                <input
                  type="text"
                  value={formData.id}
                  disabled
                  className="w-full p-2 rounded-xl border border-slate-800/50 bg-slate-950/50 text-slate-400 font-mono cursor-not-allowed"
                />
              </div>

              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Full Name <span className="text-rose-400">*</span></label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 ${
                    formErrors.fullName ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {formErrors.fullName && <p className="text-[10px] text-rose-400">{formErrors.fullName}</p>}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Institutional Email <span className="text-rose-400">*</span></label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 ${
                    formErrors.email || duplicateEmailWarning ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {duplicateEmailWarning ? (
                  <p className="text-[10px] text-rose-400 flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>{duplicateEmailWarning}</span>
                  </p>
                ) : formErrors.email ? (
                  <p className="text-[10px] text-rose-400">{formErrors.email}</p>
                ) : null}
              </div>

              {/* Phone */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Contact Phone <span className="text-rose-400">*</span></label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 ${
                    formErrors.phone ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {formErrors.phone && <p className="text-[10px] text-rose-400">{formErrors.phone}</p>}
              </div>

              {/* Department */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  {INITIAL_DEPARTMENTS.map((d) => (
                    <option key={d.code} value={d.name}>
                      {d.code} - {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Designation */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Designation</label>
                <select
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value as FacultyDesignation })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  {ALL_DESIGNATIONS.map((desig) => (
                    <option key={desig} value={desig}>
                      {desig}
                    </option>
                  ))}
                </select>
              </div>

              {/* Academic Qualification */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Academic Qualification <span className="text-rose-400">*</span></label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  className={`w-full p-2 rounded-xl border bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 ${
                    formErrors.qualification ? "border-rose-500" : "border-slate-800"
                  }`}
                />
                {formErrors.qualification && <p className="text-[10px] text-rose-400">{formErrors.qualification}</p>}
              </div>

              {/* Specialization */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* Experience Years */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Experience (Years)</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={formData.experienceYears}
                  onChange={(e) => setFormData({ ...formData, experienceYears: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* Joining Date */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Joining Date</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* Employment Status */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Employment Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as FacultyStatus })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cadre */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Faculty Cadre</label>
                <select
                  value={formData.facultyType}
                  onChange={(e) => setFormData({ ...formData, facultyType: e.target.value as FacultyType })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                >
                  {ALL_CADRES.map((cadre) => (
                    <option key={cadre} value={cadre}>
                      {cadre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cabin Location */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Cabin Location</label>
                <input
                  type="text"
                  value={formData.cabin}
                  onChange={(e) => setFormData({ ...formData, cabin: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* Weekly Workload Hours */}
              <div className="space-y-1">
                <label className="text-slate-400 font-medium">Weekly Workload (Hours)</label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={formData.weeklyWorkloadHours}
                  onChange={(e) => setFormData({ ...formData, weeklyWorkloadHours: Number(e.target.value) })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>

              {/* Office Consultation Hours */}
              <div className="space-y-1 sm:col-span-2">
                <label className="text-slate-400 font-medium">Office Consultation Hours</label>
                <input
                  type="text"
                  value={formData.officeHours}
                  onChange={(e) => setFormData({ ...formData, officeHours: e.target.value })}
                  className="w-full p-2 rounded-xl border border-slate-800 bg-slate-950 text-white focus:outline-none focus:ring-1 focus:ring-cyan-500"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800 text-xs">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-800 text-slate-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!!duplicateEmailWarning}
                onClick={handleEditFaculty}
                className="px-5 py-2 rounded-xl font-bold bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md shadow-cyan-900/40 transition active:scale-95"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && activeFaculty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl border border-rose-500/40 bg-slate-900 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-rose-300 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Confirm Faculty Record Deletion</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to permanently delete the faculty record for{" "}
              <strong className="text-white">{activeFaculty.fullName}</strong> ({activeFaculty.id}) in{" "}
              <strong>{activeFaculty.department}</strong>?
            </p>
            <p className="text-[11px] text-slate-400 bg-rose-950/30 p-2.5 rounded-xl border border-rose-500/20">
              This will release their teaching course allocations, revoke their digital ID card credentials, and unassign
              active student mentees. This operation cannot be undone.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-white text-xs transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteFaculty}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-900/30 transition active:scale-95"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete Confirmation Modal */}
      {isBulkDeleteModalOpen && selectedIds.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl border border-rose-500/40 bg-slate-900 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-rose-300 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Confirm Bulk Faculty Deletion</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              You have selected <strong className="text-white">{selectedIds.length} faculty members</strong> for permanent
              deletion. Are you sure you wish to proceed?
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setIsBulkDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-slate-400 hover:text-white text-xs transition"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-900/30 transition active:scale-95"
              >
                Confirm Bulk Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg p-6 rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Upload className="w-4 h-4 text-purple-400" />
                <span>Import Faculty Records (CSV / Excel)</span>
              </h3>
              <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              accept=".csv"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setImportingFile(e.target.files[0]);
                }
              }}
              className="hidden"
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 border-2 border-dashed border-slate-700 hover:border-emerald-500/60 rounded-xl text-center space-y-2 cursor-pointer bg-slate-950/40 transition"
            >
              <Upload className="w-9 h-9 text-emerald-400 mx-auto" />
              <div className="text-xs font-bold text-white">
                {importingFile ? importingFile.name : "Click to select or drag & drop CSV file here"}
              </div>
              <p className="text-[10px] text-slate-400">
                {importingFile
                  ? `${(importingFile.size / 1024).toFixed(1)} KB • Ready for validation and commit`
                  : "Supports .csv files with header rows. Checks email uniqueness and validates departments."}
              </p>
            </div>

            <div className="flex justify-between items-center text-xs pt-2">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="text-emerald-400 hover:underline flex items-center space-x-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Sample CSV Template</span>
              </button>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsImportModalOpen(false);
                    setImportingFile(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!importingFile}
                  onClick={handleCommitImport}
                  className="px-4 py-1.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white shadow-md transition"
                >
                  Process & Import
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Academic Workload Management Modal */}
      <FacultyWorkloadModal
        faculty={workloadFaculty}
        isOpen={isWorkloadOpen}
        onClose={() => {
          setIsWorkloadOpen(false);
          setWorkloadFaculty(null);
        }}
        onWorkloadUpdated={() => {
          setRegistryVersion((v) => v + 1);
        }}
      />

      {/* Faculty Credentials & Document Archive Modal */}
      <FacultyDocumentsModal
        faculty={documentsFaculty}
        isOpen={isDocumentsOpen}
        onClose={() => {
          setIsDocumentsOpen(false);
          setDocumentsFaculty(null);
        }}
        onDocumentsUpdated={() => {
          setRegistryVersion((v) => v + 1);
        }}
      />

      {/* Official Institutional Faculty Directory Printable / PDF Report */}
      <FacultyPrintableReportModal
        facultyList={facultyList}
        totalCount={totalRecords}
        activeFilterSummary={
          deptFilter !== "ALL"
            ? `${deptFilter} Department`
            : "All 12 Academic Departments"
        }
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </div>
  );
}
