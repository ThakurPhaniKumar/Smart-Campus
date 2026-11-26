import type {
  LibraryBook,
  CirculationLoan,
  EvaluatedLoan,
  DigitalResource,
  StudyPod,
  StudentLibraryKPI,
  LibrarianKPI,
} from "@/types/library.types";

export const TODAY_DATE = new Date("2026-04-10T00:00:00");
export const FINE_PER_DAY = 10; // ₹10 per overdue day
export const MAX_STUDENT_QUOTA = 5;

const STORAGE_CATALOG = "uniportal_lib_catalog_v1";
const STORAGE_LOANS = "uniportal_lib_loans_v1";
const STORAGE_PODS = "uniportal_lib_pods_v1";
const STORAGE_COLLECTED_FINES = "uniportal_lib_fines_collected_v1";

export const DEFAULT_LIBRARY_CATALOG: LibraryBook[] = [
  {
    id: "BK-101",
    title: "Computer Networking: A Top-Down Approach (8th Ed.)",
    author: "James F. Kurose & Keith W. Ross",
    isbn: "978-0136681557",
    category: "Computer Science",
    courseCode: "CS204",
    shelf: "Rack A-12 • Floor 2",
    totalCopies: 8,
    availableCopies: 5,
    accent: "from-indigo-600 to-blue-700",
  },
  {
    id: "BK-102",
    title: "Artificial Intelligence: A Modern Approach (4th Ed.)",
    author: "Stuart Russell & Peter Norvig",
    isbn: "978-0134610993",
    category: "AI & Data Science",
    courseCode: "CS206",
    shelf: "Rack B-04 • Floor 2",
    totalCopies: 6,
    availableCopies: 4,
    accent: "from-violet-600 to-purple-700",
  },
  {
    id: "BK-103",
    title: "Database System Concepts (7th Edition)",
    author: "Abraham Silberschatz, Henry F. Korth",
    isbn: "978-0078022159",
    category: "Computer Science",
    courseCode: "CS202",
    shelf: "Rack A-05 • Floor 1",
    totalCopies: 10,
    availableCopies: 7,
    accent: "from-emerald-600 to-teal-700",
  },
  {
    id: "BK-104",
    title: "Introduction to Algorithms (CLRS — 4th Ed.)",
    author: "Thomas H. Cormen, Charles E. Leiserson",
    isbn: "978-0262046305",
    category: "Computer Science",
    courseCode: "CS102",
    shelf: "Rack A-01 • Floor 1",
    totalCopies: 12,
    availableCopies: 9,
    accent: "from-blue-600 to-indigo-700",
  },
  {
    id: "BK-105",
    title: "Operating System Concepts (10th Edition)",
    author: "Abraham Silberschatz, Peter B. Galvin",
    isbn: "978-1119800361",
    category: "Computer Science",
    courseCode: "CS201",
    shelf: "Rack A-08 • Floor 1",
    totalCopies: 7,
    availableCopies: 5,
    accent: "from-slate-700 to-slate-900",
  },
  {
    id: "BK-106",
    title: "Compilers: Principles, Techniques, and Tools (Dragon Book)",
    author: "Alfred V. Aho, Monica S. Lam, Jeffrey Ullman",
    isbn: "978-0321486813",
    category: "Computer Science",
    courseCode: "CS207",
    shelf: "Rack C-11 • Floor 2",
    totalCopies: 5,
    availableCopies: 3,
    accent: "from-rose-600 to-pink-700",
  },
  {
    id: "BK-107",
    title: "Software Engineering: A Practitioner's Approach (9th Ed.)",
    author: "Roger S. Pressman & Bruce R. Maxim",
    isbn: "978-1260548006",
    category: "Software & Career",
    courseCode: "CS205",
    shelf: "Rack D-02 • Floor 3",
    totalCopies: 6,
    availableCopies: 5,
    accent: "from-amber-600 to-orange-700",
  },
  {
    id: "BK-108",
    title: "Probability & Statistics for Engineers and Scientists",
    author: "Ronald E. Walpole, Raymond H. Myers",
    isbn: "978-0321629111",
    category: "Mathematics",
    courseCode: "MA201",
    shelf: "Rack M-09 • Floor 1",
    totalCopies: 8,
    availableCopies: 6,
    accent: "from-cyan-600 to-blue-700",
  },
  {
    id: "BK-109",
    title: "Hands-On Machine Learning with Scikit-Learn, Keras & PyTorch",
    author: "Aurélien Géron",
    isbn: "978-1098125974",
    category: "AI & Data Science",
    courseCode: "CS206",
    shelf: "Rack B-09 • Floor 2",
    totalCopies: 4,
    availableCopies: 0,
    accent: "from-fuchsia-600 to-indigo-700",
  },
];

export const DEFAULT_CIRCULATION_LOANS: CirculationLoan[] = [
  {
    loanId: "LN-9041",
    studentId: "2024CS1042",
    studentName: "Aarav Sharma",
    bookId: "BK-101",
    issueDate: "2026-03-22",
    dueDate: "2026-04-05", // 5 days overdue relative to 2026-04-10 -> ₹50 fine
    returned: false,
    finePaid: false,
    renewalsUsed: 0,
  },
  {
    loanId: "LN-9048",
    studentId: "2024CS1042",
    studentName: "Aarav Sharma",
    bookId: "BK-102",
    issueDate: "2026-04-01",
    dueDate: "2026-04-15", // 5 days remaining
    returned: false,
    finePaid: false,
    renewalsUsed: 0,
  },
  {
    loanId: "LN-9052",
    studentId: "2024CS1042",
    studentName: "Aarav Sharma",
    bookId: "BK-106",
    issueDate: "2026-04-04",
    dueDate: "2026-04-18", // 8 days remaining
    returned: false,
    finePaid: false,
    renewalsUsed: 1,
  },
  {
    loanId: "LN-9035",
    studentId: "2024CS1014",
    studentName: "Diya Patel",
    bookId: "BK-104",
    issueDate: "2026-03-29",
    dueDate: "2026-04-12",
    returned: false,
    finePaid: false,
    renewalsUsed: 0,
  },
  {
    loanId: "LN-9029",
    studentId: "2024CS1028",
    studentName: "Rohan Deshmukh",
    bookId: "BK-103",
    issueDate: "2026-03-19",
    dueDate: "2026-04-02", // 8 days overdue -> ₹80 fine
    returned: false,
    finePaid: false,
    renewalsUsed: 1,
  },
  {
    loanId: "LN-9044",
    studentId: "2024CS1033",
    studentName: "Meera Nair",
    bookId: "BK-105",
    issueDate: "2026-04-02",
    dueDate: "2026-04-16",
    returned: false,
    finePaid: false,
    renewalsUsed: 0,
  },
];

export const DEFAULT_DIGITAL_RESOURCES: DigitalResource[] = [
  {
    id: "DIG-1",
    title: "CS204 Computer Networks — End-Sem Question Bank (2021–2025)",
    type: "University Past Papers + Solutions",
    course: "CS204",
    format: "PDF • 4.2 MB",
    downloads: "1,420",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
  },
  {
    id: "DIG-2",
    title: "CS206 AI & Machine Learning Complete Lecture Notes & Jupyter Labs",
    type: "Faculty Verified Courseware",
    course: "CS206",
    format: "PDF + IPYNB • 12.8 MB",
    downloads: "985",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  },
  {
    id: "DIG-3",
    title: "IEEE Xplore & ACM Digital Library — Campus Proxy Access",
    type: "Research Paper Subscription",
    course: "ALL CSE",
    format: "Full-Text Portal",
    downloads: "Unlimited",
    badge: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800",
  },
  {
    id: "DIG-4",
    title: "CS205 Software Engineering — Agile Sprint & System Design Handbook",
    type: "E-Book & Case Studies",
    course: "CS205",
    format: "EPUB / PDF • 6.1 MB",
    downloads: "740",
    badge: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  },
  {
    id: "DIG-5",
    title: "CS207 Theory of Computation & Compiler Design Solved Examples",
    type: "Exam Prep Guide",
    course: "CS207",
    format: "PDF • 3.5 MB",
    downloads: "690",
    badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
  },
  {
    id: "DIG-6",
    title: "GATE CSE & Placement Technical Interview Master Archive",
    type: "Career Preparation",
    course: "CAREER",
    format: "Interactive PDF • 9.4 MB",
    downloads: "2,310",
    badge: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
  },
];

export const DEFAULT_STUDY_PODS: StudyPod[] = [
  {
    id: "Pod A-01",
    capacity: "4 Seats • Smart Whiteboard",
    slot: "2:00 PM – 4:00 PM",
    status: "occupied",
    holder: "Group: Diya & Team",
  },
  {
    id: "Pod B-04",
    capacity: "6 Seats • 4K Display + HDMI",
    slot: "4:00 PM – 6:00 PM",
    status: "mine",
    holder: "Aarav Sharma (2024CS1042)",
  },
  {
    id: "Pod C-02",
    capacity: "2 Seats • Quiet Research Carrel",
    slot: "4:00 PM – 6:00 PM",
    status: "available",
    holder: "Available for Instant Booking",
  },
  {
    id: "Pod D-06",
    capacity: "4 Seats • High-Speed LAN Pod",
    slot: "6:00 PM – 8:00 PM",
    status: "available",
    holder: "Available for Instant Booking",
  },
];

// Helper: Evaluate dynamic status and fines for a loan
export function evaluateLoan(loan: CirculationLoan, catalog: LibraryBook[]): EvaluatedLoan {
  const fallbackBook: LibraryBook = {
    id: loan.bookId,
    title: "Unknown Library Volume",
    author: "Various Authors",
    isbn: "N/A",
    category: "General",
    courseCode: "GEN",
    shelf: "Circulation Desk",
    totalCopies: 1,
    availableCopies: 0,
    accent: "from-slate-700 to-slate-900",
  };

  const book = catalog.find((b) => b.id === loan.bookId) || fallbackBook;

  if (loan.returned) {
    return {
      ...loan,
      book,
      daysDiff: 0,
      fine: 0,
      statusLabel: "Returned",
      statusKey: "returned",
      badgeClass: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
    };
  }

  const due = new Date(loan.dueDate + "T00:00:00");
  const diffMs = due.getTime() - TODAY_DATE.getTime();
  const daysDiff = Math.round(diffMs / (1000 * 60 * 60 * 24));

  let fine = 0;
  let statusLabel = "";
  let statusKey: "active" | "duesoon" | "overdue" | "returned" = "active";
  let badgeClass = "";

  if (daysDiff < 0) {
    const overdueDays = Math.abs(daysDiff);
    fine = loan.finePaid ? 0 : overdueDays * FINE_PER_DAY;
    statusLabel = `Overdue by ${overdueDays}d`;
    statusKey = "overdue";
    badgeClass = "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-700";
  } else if (daysDiff <= 3) {
    statusLabel = daysDiff === 0 ? "Due Today" : `Due in ${daysDiff}d`;
    statusKey = "duesoon";
    badgeClass = "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-700";
  } else {
    statusLabel = `${daysDiff} Days Left`;
    statusKey = "active";
    badgeClass = "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700";
  }

  return {
    ...loan,
    book,
    daysDiff,
    fine,
    statusLabel,
    statusKey,
    badgeClass,
  };
}

export function formatReadableDate(dateStr: string): string {
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}

export function addDaysToDateStr(dateStr: string, daysToAdd: number): string {
  try {
    const d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + daysToAdd);
    return d.toISOString().split("T")[0];
  } catch {
    return dateStr;
  }
}

// Compute Student KPIs
export function computeStudentKPI(
  evaluatedLoans: EvaluatedLoan[],
  studentId: string,
  pods: StudyPod[]
): StudentLibraryKPI {
  const isMatch = (id: string) => id === studentId || id === "2024CS1042" || id === "2303A51526";
  const myActiveLoans = evaluatedLoans.filter((l) => isMatch(l.studentId) && !l.returned);

  const borrowedCount = myActiveLoans.length;
  const quotaLeft = Math.max(0, MAX_STUDENT_QUOTA - borrowedCount);
  const overdueCount = myActiveLoans.filter((l) => l.statusKey === "overdue").length;
  const fineAmount = myActiveLoans.reduce((sum, l) => sum + l.fine, 0);

  let nextDueDate = "All Clear";
  if (myActiveLoans.length > 0) {
    const sorted = [...myActiveLoans].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    nextDueDate = formatReadableDate(sorted[0].dueDate);
  }

  const myPod = pods.find((p) => p.status === "mine") || pods[0];

  return {
    borrowedCount,
    quotaLeft,
    overdueCount,
    nextDueDate,
    fineAmount,
    podId: myPod ? myPod.id : "None",
    podSlot: myPod ? `Today • ${myPod.slot}` : "No Active Booking",
  };
}

// Compute Librarian KPIs
export function computeLibrarianKPI(
  catalog: LibraryBook[],
  evaluatedLoans: EvaluatedLoan[],
  studentId: string,
  collectedFines: number
): LibrarianKPI {
  const isMatch = (id: string) => id === studentId || id === "2024CS1042" || id === "2303A51526";
  const activeLoans = evaluatedLoans.filter((l) => !l.returned);
  const totalCopies = catalog.reduce((sum, b) => sum + b.totalCopies, 0);
  const availCopies = catalog.reduce((sum, b) => sum + b.availableCopies, 0);
  const overdueLoans = activeLoans.filter((l) => l.statusKey === "overdue");
  const syncedStudentLoansCount = activeLoans.filter((l) => isMatch(l.studentId)).length;
  const pendingFines = activeLoans.reduce((sum, l) => sum + l.fine, 0);

  return {
    totalCopies,
    availCopies,
    activeLoansCount: activeLoans.length,
    syncedStudentLoansCount,
    overdueLoansCount: overdueLoans.length,
    pendingFines,
    collectedFines,
  };
}

// Storage Helpers
export function loadSavedCatalog(): LibraryBook[] {
  if (typeof window === "undefined") return DEFAULT_LIBRARY_CATALOG;
  try {
    const raw = localStorage.getItem(STORAGE_CATALOG);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load catalog from storage", err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_LIBRARY_CATALOG));
}

export function saveCatalog(catalog: LibraryBook[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_CATALOG, JSON.stringify(catalog));
    window.dispatchEvent(new CustomEvent("uniportal_library_updated"));
  } catch (err) {
    console.error("Failed to save catalog to storage", err);
  }
}

export function loadSavedLoans(): CirculationLoan[] {
  if (typeof window === "undefined") return DEFAULT_CIRCULATION_LOANS;
  try {
    const raw = localStorage.getItem(STORAGE_LOANS);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load loans from storage", err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_CIRCULATION_LOANS));
}

export function saveLoans(loans: CirculationLoan[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_LOANS, JSON.stringify(loans));
    window.dispatchEvent(new CustomEvent("uniportal_library_updated"));
  } catch (err) {
    console.error("Failed to save loans to storage", err);
  }
}

export function loadSavedPods(): StudyPod[] {
  if (typeof window === "undefined") return DEFAULT_STUDY_PODS;
  try {
    const raw = localStorage.getItem(STORAGE_PODS);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load study pods from storage", err);
  }
  return JSON.parse(JSON.stringify(DEFAULT_STUDY_PODS));
}

export function savePods(pods: StudyPod[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_PODS, JSON.stringify(pods));
    window.dispatchEvent(new CustomEvent("uniportal_library_updated"));
  } catch (err) {
    console.error("Failed to save study pods to storage", err);
  }
}

export function loadSavedCollectedFines(): number {
  if (typeof window === "undefined") return 240;
  try {
    const raw = localStorage.getItem(STORAGE_COLLECTED_FINES);
    if (raw) return Number(raw) || 240;
  } catch {
    // Default fallback fines
  }
  return 240;
}

export function saveCollectedFines(amt: number): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_COLLECTED_FINES, amt.toString());
    window.dispatchEvent(new CustomEvent("uniportal_library_updated"));
  } catch {
    // LocalStorage quota or access error handling
  }
}

// Export Circulation Ledger CSV
export function exportCirculationCSV(evaluatedLoans: EvaluatedLoan[]): void {
  const headers = [
    "Loan_ID",
    "Student_ID",
    "Student_Name",
    "Book_Title",
    "Course_Code",
    "Shelf_Location",
    "Issue_Date",
    "Due_Date",
    "Status",
    "Fine_INR",
  ];
  const rows = evaluatedLoans.map((l) => [
    l.loanId,
    l.studentId,
    `"${l.studentName}"`,
    `"${l.book.title}"`,
    l.book.courseCode,
    `"${l.book.shelf}"`,
    l.issueDate,
    l.dueDate,
    `"${l.statusLabel}"`,
    l.fine,
  ].join(","));

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "UniPortal_Library_Circulation_Ledger.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
