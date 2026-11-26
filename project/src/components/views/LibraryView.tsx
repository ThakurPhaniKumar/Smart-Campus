import React, { useState, useEffect, useMemo } from "react";
import {
  Library as LibraryIcon,
  Search,
  BookOpen,
  CheckCircle2,
  Clock,
  RotateCcw,
  Plus,
  BookmarkCheck,
  ExternalLink,
  Download,
  AlertCircle,
  Building,
  Filter,
  Sparkles,
  ShieldCheck,
  QrCode,
  IndianRupee,
  MonitorCheck,
  BookMarked,
  FileText,
  Armchair,
  BookPlus,
  BookUp,
  AlertTriangle,
  Wallet,
  ScanBarcode,
  X,
  Layers,
  ArrowRight,
  UserCheck,
  Info,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import {
  DEFAULT_LIBRARY_CATALOG,
  DEFAULT_CIRCULATION_LOANS,
  DEFAULT_DIGITAL_RESOURCES,
  DEFAULT_STUDY_PODS,
  loadSavedCatalog,
  saveCatalog,
  loadSavedLoans,
  saveLoans,
  loadSavedPods,
  savePods,
  loadSavedCollectedFines,
  saveCollectedFines,
  evaluateLoan,
  formatReadableDate,
  addDaysToDateStr,
  computeStudentKPI,
  computeLibrarianKPI,
  exportCirculationCSV,
  MAX_STUDENT_QUOTA,
} from "@/services/libraryService";
import type { LibraryBook, CirculationLoan, EvaluatedLoan, StudyPod } from "@/types/library.types";

export function LibraryView() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  // Active student identity for sync
  const studentId = profile?.institution_id || "2024CS1042";
  const studentName = profile?.full_name || "Aarav Sharma";

  // Main portal role: student vs librarian desk
  const [portalRole, setPortalRole] = useState<"student" | "librarian">(
    profile?.role === "admin" || profile?.role === "faculty" ? "librarian" : "student"
  );

  // Student sub-tab: catalog, loans, digital, pods
  const [studentTab, setStudentTab] = useState<"catalog" | "loans" | "digital" | "pods">("catalog");

  // Persistent shared state
  const [catalog, setCatalog] = useState<LibraryBook[]>(() => loadSavedCatalog());
  const [loans, setLoans] = useState<CirculationLoan[]>(() => loadSavedLoans());
  const [studyPods, setStudyPods] = useState<StudyPod[]>(() => loadSavedPods());
  const [collectedFines, setCollectedFines] = useState<number>(() => loadSavedCollectedFines());

  // Search & Filters in Student Catalog
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogCategory, setCatalogCategory] = useState("all");
  const [catalogCourse, setCatalogCourse] = useState("all");
  const [availableOnly, setAvailableOnly] = useState(false);

  // Search & Filters in Librarian Console
  const [libSearch, setLibSearch] = useState("");
  const [libStatusFilter, setLibStatusFilter] = useState<"all" | "student" | "overdue" | "returned">("all");

  // Quick Issue Form State (Librarian)
  const [issueStudentSelection, setIssueStudentSelection] = useState<string>(`${studentId}|${studentName}`);
  const [issueBookSelection, setIssueBookSelection] = useState<string>("");

  // Modals
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [showIdPassModal, setShowIdPassModal] = useState(false);

  // Add Book Form State
  const [newBookTitle, setNewBookTitle] = useState("");
  const [newBookAuthor, setNewBookAuthor] = useState("");
  const [newBookIsbn, setNewBookIsbn] = useState("");
  const [newBookCategory, setNewBookCategory] = useState("Computer Science");
  const [newBookCourse, setNewBookCourse] = useState("CS204");
  const [newBookCopies, setNewBookCopies] = useState("6");
  const [newBookShelf, setNewBookShelf] = useState("Rack C-08 • Floor 2");

  // Multi-tab storage sync listener
  useEffect(() => {
    const handleSync = () => {
      setCatalog(loadSavedCatalog());
      setLoans(loadSavedLoans());
      setStudyPods(loadSavedPods());
      setCollectedFines(loadSavedCollectedFines());
    };
    window.addEventListener("uniportal_library_updated", handleSync);
    return () => window.removeEventListener("uniportal_library_updated", handleSync);
  }, []);

  // Evaluated loans with live due dates, remaining days, and ₹10/day fine
  const evaluatedLoans = useMemo(() => {
    return loans.map((l) => evaluateLoan(l, catalog));
  }, [loans, catalog]);

  // Compute live KPIs
  const studentKpi = useMemo(() => {
    return computeStudentKPI(evaluatedLoans, studentId, studyPods);
  }, [evaluatedLoans, studentId, studyPods]);

  const librarianKpi = useMemo(() => {
    return computeLibrarianKPI(catalog, evaluatedLoans, studentId, collectedFines);
  }, [catalog, evaluatedLoans, studentId, collectedFines]);

  // Student loans list (active + history)
  const studentLoansList = useMemo(() => {
    const isMine = (id: string) => id === studentId || id === "2024CS1042" || id === "2303A51526";
    return evaluatedLoans.filter((l) => isMine(l.studentId));
  }, [evaluatedLoans, studentId]);

  // Filtered Catalog for Student
  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return catalog.filter((book) => {
      const matchSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q) ||
        book.courseCode.toLowerCase().includes(q);
      const matchCat = catalogCategory === "all" || book.category === catalogCategory;
      const matchCourse = catalogCourse === "all" || book.courseCode === catalogCourse;
      const matchAvail = !availableOnly || book.availableCopies > 0;
      return matchSearch && matchCat && matchCourse && matchAvail;
    });
  }, [catalog, catalogSearch, catalogCategory, catalogCourse, availableOnly]);

  // Filtered Loans for Librarian Console
  const filteredLibrarianLoans = useMemo(() => {
    const q = libSearch.trim().toLowerCase();
    return evaluatedLoans.filter((item) => {
      const matchQ =
        !q ||
        item.studentName.toLowerCase().includes(q) ||
        item.studentId.toLowerCase().includes(q) ||
        item.book.title.toLowerCase().includes(q) ||
        item.loanId.toLowerCase().includes(q);
      if (!matchQ) return false;
      if (libStatusFilter === "student") {
        return item.studentId === studentId || item.studentId === "2024CS1042" || item.studentId === "2303A51526";
      }
      if (libStatusFilter === "overdue") return !item.returned && item.statusKey === "overdue";
      if (libStatusFilter === "returned") return item.returned;
      return !item.returned; // 'all' displays active loans
    });
  }, [evaluatedLoans, libSearch, libStatusFilter, studentId]);

  // Automatically select first available book in quick issue dropdown
  useEffect(() => {
    if (!issueBookSelection && catalog.length > 0) {
      const avail = catalog.find((b) => b.availableCopies > 0);
      if (avail) setIssueBookSelection(avail.id);
    }
  }, [catalog, issueBookSelection]);

  // Action: Student Borrows Book
  const handleStudentBorrow = (bookId: string) => {
    const book = catalog.find((b) => b.id === bookId);
    if (!book || book.availableCopies <= 0) return;

    const myActive = studentLoansList.filter((l) => !l.returned);
    if (myActive.length >= MAX_STUDENT_QUOTA) {
      notify(`Borrowing quota reached (${MAX_STUDENT_QUOTA} books max). Please return a book first!`);
      return;
    }

    // Decrement available copies in catalog
    const nextCatalog = catalog.map((b) =>
      b.id === bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
    );
    setCatalog(nextCatalog);
    saveCatalog(nextCatalog);

    // Create loan
    const newLoanId = "LN-" + Math.floor(9060 + Math.random() * 900);
    const newLoan: CirculationLoan = {
      loanId: newLoanId,
      studentId,
      studentName,
      bookId: book.id,
      issueDate: "2026-04-10",
      dueDate: "2026-04-24", // 14-day standard window
      returned: false,
      finePaid: false,
      renewalsUsed: 0,
    };
    const nextLoans = [newLoan, ...loans];
    setLoans(nextLoans);
    saveLoans(nextLoans);

    notify(`✓ Issued "${book.title}" to ${studentName}! Due on 24 Apr 2026.`);
  };

  // Action: Renew Book Loan (+7 Days, max 2)
  const handleRenewLoan = (loanId: string) => {
    const targetLoan = loans.find((l) => l.loanId === loanId);
    if (!targetLoan || targetLoan.returned) return;
    if (targetLoan.renewalsUsed >= 2) {
      notify(`Maximum 2 online renewals already used for ${loanId}.`);
      return;
    }

    const nextDueDate = addDaysToDateStr(targetLoan.dueDate, 7);
    const nextLoans = loans.map((l) =>
      l.loanId === loanId ? { ...l, dueDate: nextDueDate, renewalsUsed: l.renewalsUsed + 1 } : l
    );
    setLoans(nextLoans);
    saveLoans(nextLoans);

    notify(`✓ Extended due date by +7 days for Loan ${loanId} (New Due: ${formatReadableDate(nextDueDate)})!`);
  };

  // Action: Return Book Loan
  const handleReturnLoan = (loanId: string) => {
    const targetLoan = loans.find((l) => l.loanId === loanId);
    if (!targetLoan || targetLoan.returned) return;

    const evaluated = evaluatedLoans.find((l) => l.loanId === loanId);
    if (evaluated && evaluated.fine > 0) {
      const nextCollected = collectedFines + evaluated.fine;
      setCollectedFines(nextCollected);
      saveCollectedFines(nextCollected);
    }

    // Mark loan returned
    const nextLoans = loans.map((l) =>
      l.loanId === loanId ? { ...l, returned: true, finePaid: true } : l
    );
    setLoans(nextLoans);
    saveLoans(nextLoans);

    // Restore book count on shelf
    const nextCatalog = catalog.map((b) =>
      b.id === targetLoan.bookId ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) } : b
    );
    setCatalog(nextCatalog);
    saveCatalog(nextCatalog);

    notify(`✓ Book returned (${loanId})! Shelf inventory incremented.`);
  };

  // Action: Student Pays All Fines
  const handlePayFines = () => {
    let totalToPay = 0;
    const nextLoans = loans.map((l) => {
      const isMine = l.studentId === studentId || l.studentId === "2024CS1042" || l.studentId === "2303A51526";
      if (isMine && !l.returned) {
        const evalItem = evaluatedLoans.find((ev) => ev.loanId === l.loanId);
        if (evalItem && evalItem.fine > 0) {
          totalToPay += evalItem.fine;
          return {
            ...l,
            finePaid: true,
            dueDate: "2026-04-17", // reset grace window
          };
        }
      }
      return l;
    });

    if (totalToPay > 0) {
      const nextCollected = collectedFines + totalToPay;
      setCollectedFines(nextCollected);
      saveCollectedFines(nextCollected);
      setLoans(nextLoans);
      saveLoans(nextLoans);
      notify(`✓ Paid ₹${totalToPay} overdue library fines! Loan due date extended by 7 days.`);
    } else {
      notify("No pending library dues.");
    }
  };

  // Action: Switch Study Pod Booking
  const handleReservePod = (podId: string) => {
    const nextPods = studyPods.map((p) => {
      if (p.status === "mine") {
        return { ...p, status: "available" as const, holder: "Available for Instant Booking" };
      }
      if (p.id === podId) {
        return { ...p, status: "mine" as const, holder: `${studentName} (${studentId})` };
      }
      return p;
    });
    setStudyPods(nextPods);
    savePods(nextPods);
    notify(`✓ Reserved ${podId} for ${studentName} (${studentId})!`);
  };

  // Action: Librarian Quick Issue
  const handleQuickIssue = (e: React.FormEvent) => {
    e.preventDefault();
    const [sId, sName] = issueStudentSelection.split("|");
    const book = catalog.find((b) => b.id === issueBookSelection);
    if (!book || book.availableCopies <= 0) {
      notify("Selected book has no available copies on shelf.");
      return;
    }

    const nextCatalog = catalog.map((b) =>
      b.id === book.id ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
    );
    setCatalog(nextCatalog);
    saveCatalog(nextCatalog);

    const newLoanId = "LN-" + Math.floor(9100 + Math.random() * 899);
    const newLoan: CirculationLoan = {
      loanId: newLoanId,
      studentId: sId,
      studentName: sName,
      bookId: book.id,
      issueDate: "2026-04-10",
      dueDate: "2026-04-24",
      returned: false,
      finePaid: false,
      renewalsUsed: 0,
    };
    const nextLoans = [newLoan, ...loans];
    setLoans(nextLoans);
    saveLoans(nextLoans);

    notify(`✓ Issued "${book.title}" to ${sName} (${sId})!`);
  };

  // Action: Librarian Collects / Waives Fine
  const handleWaiveOrCollectFine = (loanId: string) => {
    const item = evaluatedLoans.find((l) => l.loanId === loanId);
    if (!item) return;

    const nextCollected = collectedFines + item.fine;
    setCollectedFines(nextCollected);
    saveCollectedFines(nextCollected);

    const nextLoans = loans.map((l) =>
      l.loanId === loanId ? { ...l, finePaid: true, dueDate: "2026-04-17" } : l
    );
    setLoans(nextLoans);
    saveLoans(nextLoans);

    notify(`✓ Collected ₹${item.fine} fine for ${loanId} & extended due date!`);
  };

  // Action: Add New Book to Catalog Submit
  const handleAddBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newBookTitle.trim();
    const author = newBookAuthor.trim();
    const isbn = newBookIsbn.trim() || `978-${Math.floor(1000000000 + Math.random() * 9000000000)}`;
    const courseCode = newBookCourse.trim().toUpperCase() || "CS204";
    const totalCopies = parseInt(newBookCopies, 10) || 5;
    const shelf = newBookShelf.trim() || "Rack C-08 • Floor 2";

    if (!title || !author) return;

    const newId = "BK-" + (catalog.length + 101);
    const newBook: LibraryBook = {
      id: newId,
      title,
      author,
      isbn,
      category: newBookCategory,
      courseCode,
      shelf,
      totalCopies,
      availableCopies: totalCopies,
      accent: "from-indigo-600 to-violet-700",
    };

    const nextCatalog = [newBook, ...catalog];
    setCatalog(nextCatalog);
    saveCatalog(nextCatalog);

    setShowAddBookModal(false);
    setNewBookTitle("");
    setNewBookAuthor("");
    setNewBookIsbn("");
    notify(`✓ Added "${title}" (${totalCopies} copies) to OPAC Catalog!`);
  };

  return (
    <div className="space-y-7 animate-fade-in pb-12">
      {/* ── Top Navigation Header with Role Switcher ── */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition ${
          isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        {/* Brand & Pill */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 flex items-center justify-center text-white shadow-sm shrink-0">
            <LibraryIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className={`text-base font-extrabold tracking-tight leading-none ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                UniPortal ERP
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {portalRole === "student" ? "Student Library" : "Librarian Desk"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Central Library &amp; Digital Knowledge Center • Live Sync</p>
          </div>
        </div>

        {/* Center: Live Role Switcher (Student <-> Librarian) */}
        <div className="flex items-center justify-center no-print">
          <div
            className={`inline-flex rounded-xl p-1 border shadow-2xs ${
              isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200"
            }`}
          >
            <button
              type="button"
              onClick={() => setPortalRole("student")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-black transition cursor-pointer ${
                portalRole === "student"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Student Library Portal</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white font-bold">
                {studentName.split(" ")[0]}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPortalRole("librarian")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-black transition cursor-pointer ${
                portalRole === "librarian"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Librarian / Admin Desk</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/20 text-emerald-300 font-bold">
                Live Sync
              </span>
            </button>
          </div>
        </div>

        {/* Right User Badge */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>OPAC Catalog Synced</span>
          </div>
          <div className="text-right">
            <p className={`text-sm font-bold leading-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
              {portalRole === "student" ? studentName : "Dr. S. Radhakrishnan"}
            </p>
            <p className="text-xs text-slate-400 font-medium">
              {portalRole === "student" ? `ID: ${studentId} • B.Tech CSE` : "Chief University Librarian"}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 font-black flex items-center justify-center text-sm border border-indigo-500/20 shadow-2xs">
            {portalRole === "student"
              ? studentName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
              : "SR"}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW A: STUDENT LIBRARY PORTAL                                            */}
      {/* ========================================================================= */}
      {portalRole === "student" && (
        <div className="space-y-7 animate-fade-in">
          {/* Top Title & Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-500 uppercase tracking-wider mb-1">
                <Sparkles className="w-4 h-4" />
                <span>OPAC Catalog, Circulation &amp; Digital Knowledge Repository</span>
              </div>
              <h2 className={`text-2xl sm:text-3xl font-black tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                Central Library &amp; Digital Resources
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Search course textbooks, track your borrowed book due dates, renew active loans, and reserve quiet study pods.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 no-print">
              <button
                type="button"
                onClick={() => setPortalRole("librarian")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition cursor-pointer ${
                  isDarkMode
                    ? "bg-amber-950/40 border-amber-800 text-amber-300 hover:bg-amber-900/40"
                    : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-500" />
                <span>Open Librarian Desk</span>
              </button>
              <button
                type="button"
                onClick={() => setShowIdPassModal(true)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold shadow-2xs transition cursor-pointer ${
                  isDarkMode
                    ? "bg-slate-800 border-slate-700 text-white hover:bg-slate-700"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <QrCode className="w-4 h-4 text-indigo-500" />
                <span>Digital Library ID Pass</span>
              </button>
            </div>
          </div>

          {/* 4 Student Executive KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* KPI 1: Books Borrowed */}
            <div className="bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 rounded-2xl p-6 text-white shadow-md relative overflow-hidden flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Books Borrowed</p>
                  <h3 className="text-4xl font-black mt-2 tracking-tight">
                    {studentKpi.borrowedCount}{" "}
                    <span className="text-lg font-semibold text-indigo-200">/ {MAX_STUDENT_QUOTA} Max</span>
                  </h3>
                </div>
                <span className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold border border-white/15">
                  B.Tech Quota
                </span>
              </div>
              <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-indigo-100">
                <span>Remaining Quota:</span>
                <span className="font-extrabold text-white bg-white/15 px-2 py-0.5 rounded-md">
                  {studentKpi.quotaLeft} {studentKpi.quotaLeft === 1 ? "Book" : "Books"} Available
                </span>
              </div>
            </div>

            {/* KPI 2: Return Schedule */}
            <div
              className={`rounded-2xl p-6 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Return Schedule</p>
                  <h3
                    className={`text-4xl font-black mt-2 tracking-tight ${
                      studentKpi.overdueCount > 0 ? "text-rose-500" : "text-emerald-500"
                    }`}
                  >
                    {studentKpi.overdueCount > 0 ? `${studentKpi.overdueCount} Overdue` : `${studentKpi.borrowedCount} On Time`}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">Next Due Date:</span>
                <span className={`font-bold ${isDarkMode ? "text-white" : "text-slate-800"}`}>{studentKpi.nextDueDate}</span>
              </div>
            </div>

            {/* KPI 3: Pending Library Fines */}
            <div
              className={`rounded-2xl p-6 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Late Fine Balance</p>
                  <h3
                    className={`text-4xl font-black mt-2 tracking-tight ${
                      studentKpi.fineAmount > 0 ? "text-rose-500" : isDarkMode ? "text-white" : "text-slate-900"
                    }`}
                  >
                    ₹{studentKpi.fineAmount}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                  <IndianRupee className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">Rate: ₹10 / overdue day</span>
                <button
                  type="button"
                  onClick={handlePayFines}
                  disabled={studentKpi.fineAmount === 0}
                  className={`px-2.5 py-1 rounded-lg font-bold transition ${
                    studentKpi.fineAmount > 0
                      ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                      : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 cursor-default"
                  }`}
                >
                  {studentKpi.fineAmount > 0 ? `Pay ₹${studentKpi.fineAmount} Now` : "No Dues ✓"}
                </button>
              </div>
            </div>

            {/* KPI 4: Study Pod Booking */}
            <div
              className={`rounded-2xl p-6 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Study Pod Booking</p>
                  <h3 className={`text-2xl font-black mt-2 tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {studentKpi.podId}
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <MonitorCheck className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-5 pt-4 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">{studentKpi.podSlot}</span>
                <button
                  type="button"
                  onClick={() => setStudentTab("pods")}
                  className="font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  Manage →
                </button>
              </div>
            </div>
          </div>

          {/* Student Sub-Navigation Tabs */}
          <div
            className={`rounded-2xl border p-2 flex flex-wrap items-center justify-between gap-2 no-print transition ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStudentTab("catalog")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  studentTab === "catalog"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Search className="w-4 h-4" />
                <span>Book Catalog &amp; Search (OPAC)</span>
              </button>
              <button
                type="button"
                onClick={() => setStudentTab("loans")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  studentTab === "loans"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <BookMarked className="w-4 h-4" />
                <span>My Borrowed Books &amp; Renewals</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-500/20 text-indigo-300 font-black">
                  {studentLoansList.filter((l) => !l.returned).length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setStudentTab("digital")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  studentTab === "digital"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Digital E-Books &amp; Past Papers</span>
              </button>
              <button
                type="button"
                onClick={() => setStudentTab("pods")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  studentTab === "pods"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Armchair className="w-4 h-4" />
                <span>Discussion Pods &amp; Reading Room</span>
              </button>
            </div>

            <div className="hidden xl:flex items-center gap-2 px-3 text-xs text-slate-400 font-medium">
              <Info className="w-4 h-4 text-indigo-400" />
              <span>Standard Loan Period: <strong className={isDarkMode ? "text-white" : "text-slate-800"}>14 Days</strong> • Up to 2 Online Renewals</span>
            </div>
          </div>

          {/* ── SUB-VIEW 1: BOOK CATALOG & SEARCH (OPAC) ── */}
          {studentTab === "catalog" && (
            <div className="space-y-5 animate-fade-in">
              {/* Search & Filter Bar */}
              <div
                className={`rounded-2xl border p-5 shadow-xs transition ${
                  isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
                  {/* Search Input */}
                  <div className="md:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={catalogSearch}
                      onChange={(e) => setCatalogSearch(e.target.value)}
                      placeholder="Search by title, author, ISBN, or course code (e.g. CS204, AI, Cormen)..."
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                        isDarkMode
                          ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500"
                          : "bg-slate-50/70 border-slate-200 text-slate-800 placeholder-slate-400"
                      }`}
                    />
                  </div>

                  {/* Category Filter */}
                  <div className="md:col-span-3">
                    <select
                      value={catalogCategory}
                      onChange={(e) => setCatalogCategory(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                        isDarkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-50/70 border-slate-200 text-slate-700"
                      }`}
                    >
                      <option value="all">All Subjects &amp; Departments</option>
                      <option value="Computer Science">Computer Science &amp; Core</option>
                      <option value="AI & Data Science">AI &amp; Machine Learning</option>
                      <option value="Mathematics">Mathematics &amp; Statistics</option>
                      <option value="Electronics & Architecture">Electronics &amp; Architecture</option>
                      <option value="Software & Career">Software Eng &amp; Interview Prep</option>
                    </select>
                  </div>

                  {/* Course Tag Filter */}
                  <div className="md:col-span-2">
                    <select
                      value={catalogCourse}
                      onChange={(e) => setCatalogCourse(e.target.value)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                        isDarkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-50/70 border-slate-200 text-slate-700"
                      }`}
                    >
                      <option value="all">All Course Codes</option>
                      <option value="CS102">CS102 (DSA)</option>
                      <option value="CS201">CS201 (OS)</option>
                      <option value="CS202">CS202 (DBMS)</option>
                      <option value="CS204">CS204 (Networks)</option>
                      <option value="CS205">CS205 (Soft. Eng)</option>
                      <option value="CS206">CS206 (AI &amp; ML)</option>
                      <option value="CS207">CS207 (Compilers)</option>
                      <option value="MA201">MA201 (Prob &amp; Stats)</option>
                    </select>
                  </div>

                  {/* Availability Toggle */}
                  <div className="md:col-span-2 flex items-center justify-end">
                    <label
                      className={`inline-flex items-center gap-2 cursor-pointer select-none px-3.5 py-2.5 rounded-xl border w-full justify-center ${
                        isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-100 border-slate-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={availableOnly}
                        onChange={(e) => setAvailableOnly(e.target.checked)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                      />
                      <span className={`text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                        In-Stock Only
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Book Catalog Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCatalog.map((book) => {
                  const alreadyBorrowed = studentLoansList.some((l) => l.bookId === book.id && !l.returned);
                  const isAvailable = book.availableCopies > 0;
                  const stockPct = Math.round((book.availableCopies / book.totalCopies) * 100);

                  return (
                    <div
                      key={book.id}
                      className={`rounded-2xl border shadow-xs p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition ${
                        isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
                      }`}
                    >
                      <div>
                        {/* Top Tags */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-black text-xs">
                              {book.courseCode}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400">{book.category}</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              isAvailable
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : "bg-rose-500/10 text-rose-400 border-rose-500/30"
                            }`}
                          >
                            {isAvailable ? `${book.availableCopies} of ${book.totalCopies} Available` : "Waitlist Only"}
                          </span>
                        </div>

                        {/* Book Title & Author */}
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`w-12 h-16 rounded-xl bg-gradient-to-br ${book.accent} text-white flex flex-col items-center justify-center shrink-0 shadow-xs font-black text-xs`}
                          >
                            <span>{book.courseCode}</span>
                          </div>
                          <div>
                            <h4 className={`text-sm sm:text-base font-extrabold leading-snug ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                              {book.title}
                            </h4>
                            <p className="text-xs text-slate-400 font-medium mt-1">By {book.author}</p>
                          </div>
                        </div>

                        {/* Shelf & ISBN Metadata */}
                        <div className={`mt-4 pt-3 border-t grid grid-cols-2 gap-2 text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                          <div className={`p-2 rounded-xl border ${isDarkMode ? "bg-slate-800/40 border-slate-700/80" : "bg-slate-50 border-slate-100"}`}>
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">Shelf Location</span>
                            <span className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>{book.shelf}</span>
                          </div>
                          <div className={`p-2 rounded-xl border ${isDarkMode ? "bg-slate-800/40 border-slate-700/80" : "bg-slate-50 border-slate-100"}`}>
                            <span className="text-[10px] font-bold uppercase text-slate-400 block">ISBN-13</span>
                            <span className="font-mono font-semibold text-slate-400 text-[11px]">{book.isbn}</span>
                          </div>
                        </div>
                      </div>

                      {/* Stock Bar & Borrow Button */}
                      <div className="space-y-3 pt-1">
                        <div className={`w-full h-1.5 rounded-full overflow-hidden ${isDarkMode ? "bg-slate-800" : "bg-slate-100"}`}>
                          <div
                            className={`h-full rounded-full transition-all ${isAvailable ? "bg-indigo-500" : "bg-rose-500"}`}
                            style={{ width: `${stockPct}%` }}
                          ></div>
                        </div>

                        {alreadyBorrowed ? (
                          <button
                            type="button"
                            onClick={() => setStudentTab("loans")}
                            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-500/20 transition"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Already Borrowed • View Loan</span>
                          </button>
                        ) : !isAvailable ? (
                          <button
                            disabled
                            className={`w-full py-2.5 px-4 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed ${
                              isDarkMode ? "bg-slate-800 text-slate-500 border-slate-700" : "bg-slate-100 text-slate-400 border-slate-200"
                            }`}
                          >
                            <Clock className="w-4 h-4" />
                            <span>All Copies Issued • Out of Stock</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStudentBorrow(book.id)}
                            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer active:scale-95"
                          >
                            <BookPlus className="w-4 h-4" />
                            <span>Borrow Book (14-Day Loan)</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── SUB-VIEW 2: MY BORROWED BOOKS & DUE DATES ── */}
          {studentTab === "loans" && (
            <div className="space-y-5 animate-fade-in">
              <div
                className={`rounded-2xl border shadow-xs overflow-hidden transition ${
                  isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div
                  className={`p-5 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50/70 border-slate-200"
                  }`}
                >
                  <div>
                    <h3 className={`text-base font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      Active Borrowed Books &amp; Circulation History
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Renew books online (+7 days extension) or return books directly to update shelf availability.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Student ID: {studentId}
                  </span>
                </div>

                <div className={`divide-y ${isDarkMode ? "divide-slate-800" : "divide-slate-200"}`}>
                  {studentLoansList.length === 0 ? (
                    <div className="p-10 text-center text-slate-400 text-sm">
                      No books borrowed yet. Browse the OPAC Catalog to borrow course textbooks!
                    </div>
                  ) : (
                    studentLoansList.map((loan) => (
                      <div
                        key={loan.loanId}
                        className={`p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition ${
                          isDarkMode ? "hover:bg-slate-800/40" : "hover:bg-slate-50/70"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-14 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex flex-col items-center justify-center font-black text-xs shrink-0">
                            <span>{loan.book.courseCode}</span>
                            <span className="text-[9px] text-slate-400">{loan.loanId}</span>
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className={`text-sm sm:text-base font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                                {loan.book.title}
                              </h4>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${loan.badgeClass}`}>
                                {loan.statusLabel}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {loan.book.author} • ISBN: {loan.book.isbn} • {loan.book.shelf}
                            </p>
                            <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-400">
                              <span>
                                <strong>Issued:</strong> {formatReadableDate(loan.issueDate)}
                              </span>
                              <span>
                                <strong>Due Date:</strong>{" "}
                                <span className={`font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                                  {formatReadableDate(loan.dueDate)}
                                </span>
                              </span>
                              <span>
                                <strong>Renewals Used:</strong> {loan.renewalsUsed} / 2
                              </span>
                              {loan.fine > 0 && (
                                <span className="text-rose-500 font-black">Late Fine: ₹{loan.fine}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Student Actions */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {!loan.returned ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleRenewLoan(loan.loanId)}
                                className={`px-3.5 py-2 rounded-xl border text-xs font-black transition cursor-pointer ${
                                  isDarkMode
                                    ? "bg-indigo-950/40 border-indigo-800 text-indigo-300 hover:bg-indigo-900/40"
                                    : "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                                }`}
                              >
                                +7 Days Renew
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReturnLoan(loan.loanId)}
                                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition cursor-pointer active:scale-95"
                              >
                                Return Book
                              </button>
                            </>
                          ) : (
                            <span
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                                isDarkMode ? "bg-slate-800 border-slate-700 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-500"
                              }`}
                            >
                              Returned to Shelf ✓
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── SUB-VIEW 3: DIGITAL E-RESOURCES & PAST PAPERS ── */}
          {studentTab === "digital" && (
            <div className="space-y-5 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {DEFAULT_DIGITAL_RESOURCES.map((res) => (
                  <div
                    key={res.id}
                    className={`rounded-2xl border shadow-xs p-5 flex flex-col justify-between space-y-4 hover:shadow-md transition ${
                      isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black border ${res.badge}`}>
                          {res.course}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">{res.format}</span>
                      </div>
                      <h4 className={`text-sm sm:text-base font-extrabold leading-snug ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                        {res.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        {res.type} • {res.downloads} Student Accesses
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => notify(`Opening digital resource: ${res.title}`)}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer active:scale-95 shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Access / Download PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SUB-VIEW 4: STUDY PODS & READING ROOM BOOKING ── */}
          {studentTab === "pods" && (
            <div className="space-y-5 animate-fade-in">
              <div
                className={`rounded-2xl border p-6 shadow-xs transition ${
                  isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
                }`}
              >
                <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                  <div>
                    <h3 className={`text-base font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      Central Library Discussion Pods &amp; Quiet Carrels
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Click any available pod to switch your active reservation for today's study session.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    Floor 3 • Collaborative Zone
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
                  {studyPods.map((pod) => {
                    const isMine = pod.status === "mine";
                    const isOccupied = pod.status === "occupied";

                    return (
                      <div
                        key={pod.id}
                        className={`p-4 rounded-2xl border transition flex flex-col justify-between space-y-4 ${
                          isMine
                            ? isDarkMode
                              ? "border-indigo-500 bg-indigo-950/30 ring-2 ring-indigo-500/20"
                              : "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20"
                            : isOccupied
                            ? isDarkMode
                              ? "border-slate-800 bg-slate-800/40 opacity-70"
                              : "border-slate-200 bg-slate-100/70 opacity-75"
                            : isDarkMode
                            ? "border-slate-800 bg-slate-800/30 hover:border-indigo-400"
                            : "border-slate-200 bg-white hover:border-indigo-300"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className={`text-base font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                              {pod.id}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                isMine
                                  ? "bg-indigo-600 text-white"
                                  : isOccupied
                                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                                  : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              }`}
                            >
                              {isMine ? "Your Active Pod" : isOccupied ? "Occupied" : "Available"}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-slate-400 mt-1">{pod.capacity}</p>
                          <p className="text-xs text-slate-400 mt-2">
                            <strong>Slot:</strong> {pod.slot}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{pod.holder}</p>
                        </div>

                        {isMine ? (
                          <button disabled className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-black">
                            Reserved for {studentName.split(" ")[0]} ✓
                          </button>
                        ) : isOccupied ? (
                          <button
                            disabled
                            className={`w-full py-2 rounded-xl text-xs font-bold cursor-not-allowed ${
                              isDarkMode ? "bg-slate-800 text-slate-500" : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            In Use
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleReservePod(pod.id)}
                            className={`w-full py-2 rounded-xl border text-xs font-black transition cursor-pointer active:scale-95 ${
                              isDarkMode
                                ? "bg-slate-800 border-indigo-700 text-indigo-300 hover:bg-indigo-600 hover:text-white"
                                : "bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white"
                            }`}
                          >
                            Switch Booking Here
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW B: LIBRARIAN / ADMIN CIRCULATION & INVENTORY CONSOLE                 */}
      {/* ========================================================================= */}
      {portalRole === "librarian" && (
        <div className="space-y-7 animate-fade-in">
          {/* Top Banner: Librarian Desk */}
          <div
            className={`rounded-2xl p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-5 border ${
              isDarkMode
                ? "bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-indigo-900/60 text-white"
                : "bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-slate-700 text-white"
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Central Library Administration • Circulation &amp; OPAC Inventory Desk</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                Librarian Issue, Return &amp; Fine Ledger Console
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                Issue books to any student, process desk returns, extend due dates, waive/collect overdue fines, or add new textbooks. Any action for{" "}
                <strong className="text-white underline decoration-emerald-400">{studentName} ({studentId})</strong>{" "}
                immediately updates their Student Portal in real time!
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
              <button
                type="button"
                onClick={() => setShowAddBookModal(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black shadow-sm transition cursor-pointer active:scale-95"
              >
                <BookPlus className="w-4 h-4" />
                <span>+ Add New Book to Catalog</span>
              </button>
              <button
                type="button"
                onClick={() => exportCirculationCSV(evaluatedLoans)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export Circulation CSV</span>
              </button>
            </div>
          </div>

          {/* 4 Librarian KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div
              className={`rounded-2xl p-5 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Catalog Inventory</p>
                  <h3 className={`text-3xl font-black mt-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {librarianKpi.totalCopies} Copies
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                  <LibraryIcon className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">Available on Shelf</span>
                <span className="font-black text-indigo-400">{librarianKpi.availCopies} Copies</span>
              </div>
            </div>

            <div
              className={`rounded-2xl p-5 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Active Issued Loans</p>
                  <h3 className={`text-3xl font-black mt-1.5 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    {librarianKpi.activeLoansCount} Books
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <BookUp className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">{studentName.split(" ")[0]}'s Loans</span>
                <span className="font-black text-emerald-400">{librarianKpi.syncedStudentLoansCount} Active</span>
              </div>
            </div>

            <div
              className={`rounded-2xl p-5 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Overdue Loans</p>
                  <h3 className="text-3xl font-black text-rose-500 mt-1.5">{librarianKpi.overdueLoansCount} Overdue</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center border border-rose-500/20">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">Auto-Reminder Status</span>
                <span className={`font-bold ${isDarkMode ? "text-white" : "text-slate-800"}`}>SMS &amp; Email Active</span>
              </div>
            </div>

            <div
              className={`rounded-2xl p-5 border shadow-xs flex flex-col justify-between transition ${
                isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Pending Late Fines</p>
                  <h3 className="text-3xl font-black text-amber-500 mt-1.5">₹{librarianKpi.pendingFines}</h3>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20">
                  <Wallet className="w-5 h-5" />
                </div>
              </div>
              <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <span className="text-slate-400 font-medium">Collected Today</span>
                <span className="font-black text-emerald-400">₹{librarianKpi.collectedFines}</span>
              </div>
            </div>
          </div>

          {/* Quick Issue Book Desk */}
          <div
            className={`rounded-2xl border p-6 shadow-xs transition ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                  <ScanBarcode className="w-4 h-4" />
                </div>
                <div>
                  <h3 className={`text-sm font-black uppercase tracking-wider ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    Quick Circulation Desk — Issue Book to Student
                  </h3>
                  <p className="text-xs text-slate-400">
                    Select a student and an available book to issue immediately (14-day standard loan window)
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleQuickIssue} className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <div className="md:col-span-4">
                <label className="block text-xs font-bold mb-1">Select Student</label>
                <select
                  value={issueStudentSelection}
                  onChange={(e) => setIssueStudentSelection(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50/70 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value={`${studentId}|${studentName}`}>
                    {studentId} — {studentName} (Synced Student)
                  </option>
                  <option value="2024CS1014|Diya Patel">2024CS1014 — Diya Patel</option>
                  <option value="2024CS1028|Rohan Deshmukh">2024CS1028 — Rohan Deshmukh</option>
                  <option value="2024CS1033|Meera Nair">2024CS1033 — Meera Nair</option>
                  <option value="2024CS1064|Ananya Reddy">2024CS1064 — Ananya Reddy</option>
                </select>
              </div>

              <div className="md:col-span-5">
                <label className="block text-xs font-bold mb-1">Select Available Book from Catalog</label>
                <select
                  value={issueBookSelection}
                  onChange={(e) => setIssueBookSelection(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50/70 border-slate-200 text-slate-800"
                  }`}
                >
                  {catalog.map((b) => (
                    <option key={b.id} value={b.id} disabled={b.availableCopies <= 0}>
                      [{b.courseCode}] {b.title} ({b.availableCopies} avail)
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black shadow-xs transition cursor-pointer active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Issue Book Now</span>
                </button>
              </div>
            </form>
          </div>

          {/* Active Circulation & Overdue Ledger Table */}
          <div
            className={`rounded-2xl border shadow-xs overflow-hidden transition ${
              isDarkMode ? "bg-slate-900/90 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div
              className={`p-4 sm:px-6 border-b flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                isDarkMode ? "bg-slate-800/50 border-slate-800" : "bg-slate-50/70 border-slate-200"
              }`}
            >
              <div>
                <h3 className={`text-base font-extrabold flex items-center gap-2 ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  <span>University Circulation &amp; Overdue Fine Ledger</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                    {filteredLibrarianLoans.length} Records
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Process book returns, grant +7 day renewals, or waive/collect late fines across all students.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 no-print">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={libSearch}
                    onChange={(e) => setLibSearch(e.target.value)}
                    placeholder="Search student, ID, or book..."
                    className={`pl-9 pr-3 py-1.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-56 ${
                      isDarkMode
                        ? "bg-slate-800 border-slate-700 text-white placeholder-slate-500"
                        : "bg-white border-slate-200 text-slate-800 placeholder-slate-400"
                    }`}
                  />
                </div>

                <select
                  value={libStatusFilter}
                  onChange={(e) => setLibStatusFilter(e.target.value as any)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <option value="all">All Active Loans</option>
                  <option value="student">{studentName} ({studentId})</option>
                  <option value="overdue">Overdue Only</option>
                  <option value="returned">Returned History</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-extrabold uppercase tracking-wider ${
                      isDarkMode
                        ? "bg-slate-800/80 border-slate-700 text-slate-400"
                        : "bg-slate-100/80 border-slate-200 text-slate-600"
                    }`}
                  >
                    <th className="py-3.5 px-4">Loan ID</th>
                    <th className="py-3.5 px-4">Student Name &amp; ID</th>
                    <th className="py-3.5 px-4">Book Title &amp; ISBN</th>
                    <th className="py-3.5 px-4 text-center">Issue Date</th>
                    <th className="py-3.5 px-4 text-center">Due Date</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-center">Late Fine</th>
                    <th className="py-3.5 px-4 text-right">Librarian Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-sm ${isDarkMode ? "divide-slate-800" : "divide-slate-200"}`}>
                  {filteredLibrarianLoans.map((item) => {
                    const isSyncedStudent =
                      item.studentId === studentId || item.studentId === "2024CS1042" || item.studentId === "2303A51526";

                    return (
                      <tr
                        key={item.loanId}
                        className={`transition ${
                          isSyncedStudent
                            ? isDarkMode
                              ? "bg-indigo-950/20 hover:bg-indigo-950/40"
                              : "bg-indigo-50/40 hover:bg-indigo-50/80"
                            : isDarkMode
                            ? "hover:bg-slate-800/40"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono text-xs font-black text-slate-400">{item.loanId}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                              {item.studentName}
                            </span>
                            {isSyncedStudent && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-black bg-indigo-600 text-white">
                                Synced
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 font-medium">{item.studentId}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className={`font-bold ${isDarkMode ? "text-white" : "text-slate-900"}`}>{item.book.title}</p>
                          <p className="text-xs text-slate-400">
                            {item.book.courseCode} • ISBN: {item.book.isbn}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-center text-xs font-semibold text-slate-400">
                          {formatReadableDate(item.issueDate)}
                        </td>
                        <td className={`py-3.5 px-4 text-center text-xs font-black ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                          {formatReadableDate(item.dueDate)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-black border ${item.badgeClass}`}>
                            {item.statusLabel}
                          </span>
                        </td>
                        <td
                          className={`py-3.5 px-4 text-center font-black ${
                            item.fine > 0 ? "text-rose-500" : "text-slate-400"
                          }`}
                        >
                          ₹{item.fine}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {!item.returned ? (
                            <div className="inline-flex items-center gap-1.5">
                              {item.fine > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleWaiveOrCollectFine(item.loanId)}
                                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                                    isDarkMode
                                      ? "bg-amber-950/40 text-amber-300 border-amber-800 hover:bg-amber-900/40"
                                      : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                                  }`}
                                >
                                  Collect ₹{item.fine}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleRenewLoan(item.loanId)}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                                  isDarkMode
                                    ? "bg-indigo-950/40 text-indigo-300 border-indigo-800 hover:bg-indigo-900/40"
                                    : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                                }`}
                              >
                                +7d
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReturnLoan(item.loanId)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer active:scale-95"
                              >
                                Mark Returned
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs font-bold text-slate-400">Completed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 1: ADD NEW BOOK TO CATALOG (LIBRARIAN) ── */}
      {showAddBookModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print animate-fade-in">
          <div
            className={`rounded-2xl max-w-lg w-full p-6 shadow-2xl border space-y-5 ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className={`flex items-center justify-between border-b pb-4 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
                  <BookPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">Add New Book to OPAC Catalog</h3>
                  <p className="text-xs text-slate-400">Immediately available for students to search and borrow</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddBookModal(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddBookSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Book Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Designing Data-Intensive Applications"
                  value={newBookTitle}
                  onChange={(e) => setNewBookTitle(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Author(s)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Martin Kleppmann"
                    value={newBookAuthor}
                    onChange={(e) => setNewBookAuthor(e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">ISBN-13</label>
                  <input
                    type="text"
                    placeholder="978-1449373320"
                    value={newBookIsbn}
                    onChange={(e) => setNewBookIsbn(e.target.value)}
                    className={`w-full px-3.5 py-2 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Category</label>
                  <select
                    value={newBookCategory}
                    onChange={(e) => setNewBookCategory(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-bold ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-white border-slate-300 text-slate-700"
                    }`}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="AI & Data Science">AI &amp; Data Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Electronics & Architecture">Electronics &amp; Arch</option>
                    <option value="Software & Career">Software &amp; Career</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Course Code Tag</label>
                  <input
                    type="text"
                    required
                    value={newBookCourse}
                    onChange={(e) => setNewBookCourse(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-bold uppercase ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Total Copies</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={newBookCopies}
                    onChange={(e) => setNewBookCopies(e.target.value)}
                    required
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-bold text-center ${
                      isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Shelf / Rack Location</label>
                <input
                  type="text"
                  required
                  value={newBookShelf}
                  onChange={(e) => setNewBookShelf(e.target.value)}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs font-semibold ${
                    isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
              </div>

              <div className={`flex justify-end gap-2 pt-3 border-t ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <button
                  type="button"
                  onClick={() => setShowAddBookModal(false)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isDarkMode ? "bg-slate-800 text-slate-300 hover:bg-slate-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md transition cursor-pointer"
                >
                  Add Book to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 2: DIGITAL LIBRARY ID CARD PASS ── */}
      {showIdPassModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print animate-fade-in">
          <div
            className={`rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="bg-gradient-to-r from-indigo-600 to-violet-700 p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black">
                  {studentName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{studentName}</h3>
                  <p className="text-xs text-indigo-100">Roll ID: {studentId} • B.Tech CSE (Sem 4)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIdPassModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-center">
              <div
                className={`inline-flex flex-col items-center p-4 rounded-2xl border ${
                  isDarkMode ? "bg-slate-800 border-slate-700" : "bg-slate-50 border-slate-200"
                }`}
              >
                {/* Simulated Barcode SVG */}
                <svg className="w-56 h-16" viewBox="0 0 220 60" fill="none">
                  <rect x="6" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="14" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="20" y="5" width="6" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="30" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="36" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="46" y="5" width="8" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="58" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="64" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="74" y="5" width="6" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="84" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="92" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="100" y="5" width="8" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="112" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="118" y="5" width="6" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="130" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="138" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="146" y="5" width="8" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="158" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="166" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="174" y="5" width="6" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="184" y="5" width="4" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="194" y="5" width="2" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="202" y="5" width="6" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                  <rect x="212" y="5" width="3" height="50" fill={isDarkMode ? "#ffffff" : "#0f172a"} />
                </svg>
                <span className="text-xs font-mono font-bold tracking-widest text-slate-400 mt-1">
                  LIB-{studentId}-PASS
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Scan this barcode at the Central Library RFID Kiosk for instant self-checkout and reading room entry.
              </p>
              <button
                type="button"
                onClick={() => setShowIdPassModal(false)}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
