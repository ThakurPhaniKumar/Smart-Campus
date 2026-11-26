// ==============================================================================
// SMART CAMPUS ERP — ADVANCED FEE & PAYMENT MANAGEMENT SYSTEM TYPES
// ==============================================================================

export type PaymentMethod =
  | 'UPI'
  | 'Debit Card'
  | 'Credit Card'
  | 'Net Banking'
  | 'Campus Wallet'
  | 'Cash Desk / DD'
  | 'online'
  | 'cash'
  | 'card'
  | 'upi'
  | 'netbanking'
  | 'wallet'
  | 'cheque'
  | 'dd'
  | 'pos'
  | 'Card'
  | 'NetBanking'
  | 'Wallet'
  | 'Cash'
  | 'DemandDraft';

export type PaymentStatus =
  | 'SUCCESS'
  | 'FAILED'
  | 'PENDING'
  | 'REFUND_REQUESTED'
  | 'REFUNDED'
  | 'succeeded'
  | 'failed'
  | 'refunded';

export type FeeInvoiceStatus =
  | 'Paid'
  | 'Partially Paid'
  | 'Due'
  | 'Overdue'
  | 'Waived'
  | 'Partial'
  | 'Unpaid';

export interface FeeBreakdownItem {
  headId?: string;
  name?: string;
  title?: string;
  category:
    | 'Tuition'
    | 'Admission'
    | 'Examination'
    | 'Laboratory'
    | 'Library'
    | 'Development'
    | 'Hostel'
    | 'Transport'
    | 'Miscellaneous'
    | string;
  amount: number;
}

export interface FeeStructureConfig {
  id: string; // FS-BTECH-CSE-S6
  programCode?: string; // BTECH_CSE
  programName?: string;
  course?: string;
  department: string;
  semester: number;
  academicYear: string; // 2026-2027
  breakdown?: FeeBreakdownItem[];
  totalBaseFee?: number;
  tuitionFee?: number;
  examinationFee?: number;
  libraryFee?: number;
  laboratoryFee?: number;
  hostelFeeOptional?: number;
  hostelFee?: number;
  transportFeeOptional?: number;
  transportFee?: number;
  developmentFee?: number;
  sportsFee?: number;
  dueDate?: string;
  lateFeePerDay?: number;
  installmentsAllowed?: boolean;
  installmentCount?: number;
  published?: boolean;
  isActive?: boolean;
  studentCategory?: string;
  updatedAt?: string;
}

export interface FeeInstallmentPlan {
  id: string; // INST-1
  installmentNumber: number; // 1, 2, 3
  title: string; // "1st Installment (Advance Academic)"
  amount: number;
  dueDate: string;
  paidAmount?: number;
  balanceAmount?: number;
  status: 'Paid' | 'Partially Paid' | 'Due' | 'Overdue';
  receiptNumber?: string;
  paidAt?: string;
}

export interface StudentFeeInvoice {
  id: string; // INV-2026-xxxxx
  invoiceNumber: string; // SC-INV-2026-0042
  studentId: string;
  studentName: string;
  rollNumber: string;
  department: string;
  course: string;
  semester: number;
  academicYear: string;
  category?: 'Regular' | 'Management' | 'NRI' | 'Sports Quota' | string;
  hostelSubscribed?: boolean;
  transportSubscribed?: boolean;
  items: FeeBreakdownItem[];
  breakdown?: FeeBreakdownItem[];
  grossFee: number;
  grossAmount?: number;
  scholarshipDiscount: number;
  scholarshipDeduction?: number;
  scholarshipName?: string;
  concessionAmount?: number;
  concessionReason?: string;
  lateFines?: number;
  netPayable: number;
  paidAmount: number;
  balanceAmount: number;
  outstandingBalance?: number;
  dueDate: string;
  status: FeeInvoiceStatus;
  installments: FeeInstallmentPlan[];
  createdAt: string;
  lastPaymentDate?: string;
}

export interface PaymentOrder {
  orderId: string; // ORDER-2026-xxxx
  id?: string; // alias
  invoiceId: string;
  studentId: string;
  studentName: string;
  amount: number;
  currency: 'INR' | 'USD';
  purpose?: string;
  installmentId?: string;
  installmentTitle?: string;
  createdTimestamp: string;
  expiresAt: string;
  signatureSalt: string;
}

export interface PaymentTransactionRecord {
  id: string; // TXN-xxxxx
  receiptNumber: string; // SC-REC-2026-000042
  orderId: string;
  invoiceId: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  department: string;
  semester: number;
  academicYear?: string;
  amount: number;
  currency: 'INR' | 'USD';
  method: PaymentMethod;
  paymentMethod?: string;
  status: PaymentStatus;
  gatewayTransactionId: string;
  gatewaySignature?: string;
  digitalSignature?: string;
  paymentTimestamp: string;
  createdAt?: string;
  payerVpaOrMaskedCard?: string;
  payerEmail?: string;
  payerPhone?: string;
  installmentId?: string;
  receiptPdfUrl?: string; // Stored in IndexedDB blob or generated data URL
  remarks?: string;
  notes?: string;
  authorizationCode?: string;
  itemizedBreakdown?: Array<{ headId?: string; title: string; category: string; amount: number }>;
  scholarshipDeduction?: number;
  lateFineWaived?: number;
  remainingBalance?: number;
}

export interface PaymentRefundRecord {
  id: string; // REF-2026-xxxxx
  transactionId: string;
  receiptNumber: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  amount: number;
  reason: string;
  requestedDate: string;
  requestedAt?: string;
  status:
    | 'Pending Review'
    | 'Approved'
    | 'Declined'
    | 'Credited to Source'
    | 'Pending'
    | 'Rejected'
    | 'Credited';
  reviewedBy?: string;
  reviewedDate?: string;
  adminNotes?: string;
  gatewayRefundRef?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  accountHolderName?: string;
}

export interface ScholarshipTypeConfig {
  id: string;
  name: string;
  category: 'Merit' | 'Need-Based' | 'Sports Excellence' | 'Staff Ward' | 'State Fellowship';
  discountAmount: number;
  minCgpaRequirement: number;
  annualFamilyIncomeCeiling?: number;
  description: string;
  active: boolean;
}

export interface ScholarshipApplicationRecord {
  id: string; // SCH-APP-xxxxx
  studentId: string;
  studentName: string;
  rollNumber: string;
  department: string;
  cgpa: number;
  academicGpa?: number;
  scholarshipId: string;
  scholarshipName: string;
  annualFamilyIncome: number;
  familyAnnualIncome: number;
  applicationStatement?: string;
  evidenceDocumentName?: string;
  evidenceDocumentKey?: string;
  status: 'Submitted' | 'Verified' | 'Approved' | 'Rejected' | 'Pending';
  awardedAmount: number;
  awardAmount?: number;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  appliedAt?: string;
}

export interface FinanceAnalyticsTelemetry {
  totalGrossGenerated: number;
  totalGrossInvoiced: number;
  totalCollected: number;
  totalCollectedToDate: number;
  totalOutstanding: number;
  totalOutstandingDues: number;
  pendingTransactionsCount: number;
  failedTransactionsCount: number;
  totalRefundsAmount: number;
  totalScholarshipsAwarded: number;
  totalScholarshipConcessions: number;
  collectionEfficiencyPercent: number;
  overallCollectionRate: number;
  monthlyTrend: Array<{ month: string; collected: number; target: number }>;
  departmentCollection: Array<{ department: string; collected: number; pending: number }>;
  departmentBreakdown: Array<{ department: string; collected: number; totalInvoiced: number }>;
  categoryDistribution: Array<{ category: string; amount: number; count: number }>;
  feeHeadDistribution: Array<{ category: string; totalAmount: number; percentage: number }>;
  paymentMethodDistribution: Array<{ method: string; count: number; totalAmount: number }>;
}
