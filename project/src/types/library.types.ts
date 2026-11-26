export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: "Computer Science" | "AI & Data Science" | "Mathematics" | "Electronics & Architecture" | "Software & Career" | string;
  courseCode: string;
  shelf: string;
  totalCopies: number;
  availableCopies: number;
  accent: string;
}

export interface CirculationLoan {
  loanId: string;
  studentId: string;
  studentName: string;
  bookId: string;
  issueDate: string;
  dueDate: string;
  returned: boolean;
  finePaid: boolean;
  renewalsUsed: number;
}

export interface EvaluatedLoan extends CirculationLoan {
  book: LibraryBook;
  daysDiff: number;
  fine: number;
  statusLabel: string;
  statusKey: "active" | "duesoon" | "overdue" | "returned";
  badgeClass: string;
}

export interface DigitalResource {
  id: string;
  title: string;
  type: string;
  course: string;
  format: string;
  downloads: string;
  badge: string;
}

export interface StudyPod {
  id: string;
  capacity: string;
  slot: string;
  status: "mine" | "available" | "occupied";
  holder: string;
}

export interface StudentLibraryKPI {
  borrowedCount: number;
  quotaLeft: number;
  overdueCount: number;
  nextDueDate: string;
  fineAmount: number;
  podId: string;
  podSlot: string;
}

export interface LibrarianKPI {
  totalCopies: number;
  availCopies: number;
  activeLoansCount: number;
  syncedStudentLoansCount: number;
  overdueLoansCount: number;
  pendingFines: number;
  collectedFines: number;
}
