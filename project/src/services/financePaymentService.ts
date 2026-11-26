// ==============================================================================
// SMART CAMPUS ERP — ADVANCED FEE & PAYMENT MANAGEMENT SERVICE
// Online gateway simulator, installment plans, automatic PDF receipts,
// scholarship deductions, refund processing, and financial analytics.
// ==============================================================================

import type {
  FeeStructureConfig,
  StudentFeeInvoice,
  PaymentOrder,
  PaymentTransactionRecord,
  PaymentRefundRecord,
  ScholarshipTypeConfig,
  ScholarshipApplicationRecord,
  FinanceAnalyticsTelemetry,
  PaymentMethod,
  PaymentStatus,
} from '../types/financePayment.types';
import { fileStorageService } from './fileStorageService.ts';

const STORAGE_KEYS = {
  STRUCTURES: 'smart_campus_finance_structures_v1',
  INVOICES: 'smart_campus_finance_invoices_v1',
  TRANSACTIONS: 'smart_campus_finance_transactions_v1',
  ORDERS: 'smart_campus_finance_orders_v1',
  REFUNDS: 'smart_campus_finance_refunds_v1',
  SCHOLARSHIP_TYPES: 'smart_campus_finance_scholarship_types_v1',
  SCHOLARSHIP_APPS: 'smart_campus_finance_scholarship_apps_v1',
  SEEDED: 'smart_campus_finance_seeded_v1',
};

class FinancePaymentService {
  private structures: FeeStructureConfig[] = [];
  private invoices: StudentFeeInvoice[] = [];
  private transactions: PaymentTransactionRecord[] = [];
  private orders: PaymentOrder[] = [];
  private refunds: PaymentRefundRecord[] = [];
  private scholarshipTypes: ScholarshipTypeConfig[] = [];
  private scholarshipApps: ScholarshipApplicationRecord[] = [];

  private broadcastChannel: BroadcastChannel | null = null;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.initBroadcast();
    this.loadData();
    this.ensureSeededData();
  }

  private initBroadcast() {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        this.broadcastChannel = new BroadcastChannel('smart_campus_finance_bus');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'FINANCE_UPDATE') {
            this.loadData();
            this.notifyListeners();
          }
        };
      }
    } catch {
      // Fallback
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  private emitUpdate() {
    this.notifyListeners();
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type: 'FINANCE_UPDATE', timestamp: Date.now() });
      } catch {
        // Fallback when BroadcastChannel is unavailable
      }
    }
  }

  private loadData() {
    try {
      const s = localStorage.getItem(STORAGE_KEYS.STRUCTURES);
      this.structures = s ? JSON.parse(s) : [];

      const inv = localStorage.getItem(STORAGE_KEYS.INVOICES);
      this.invoices = inv ? JSON.parse(inv) : [];

      const tx = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      this.transactions = tx ? JSON.parse(tx) : [];

      const ord = localStorage.getItem(STORAGE_KEYS.ORDERS);
      this.orders = ord ? JSON.parse(ord) : [];

      const ref = localStorage.getItem(STORAGE_KEYS.REFUNDS);
      this.refunds = ref ? JSON.parse(ref) : [];

      const st = localStorage.getItem(STORAGE_KEYS.SCHOLARSHIP_TYPES);
      this.scholarshipTypes = st ? JSON.parse(st) : [];

      const sa = localStorage.getItem(STORAGE_KEYS.SCHOLARSHIP_APPS);
      this.scholarshipApps = sa ? JSON.parse(sa) : [];
    } catch (err) {
      console.warn('Failed to parse finance localStorage data', err);
    }
  }

  private saveAll() {
    try {
      localStorage.setItem(STORAGE_KEYS.STRUCTURES, JSON.stringify(this.structures));
      localStorage.setItem(STORAGE_KEYS.INVOICES, JSON.stringify(this.invoices));
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(this.transactions));
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(this.orders));
      localStorage.setItem(STORAGE_KEYS.REFUNDS, JSON.stringify(this.refunds));
      localStorage.setItem(STORAGE_KEYS.SCHOLARSHIP_TYPES, JSON.stringify(this.scholarshipTypes));
      localStorage.setItem(STORAGE_KEYS.SCHOLARSHIP_APPS, JSON.stringify(this.scholarshipApps));
    } catch (err) {
      console.error('Error saving finance records to localStorage', err);
    }
  }

  private ensureSeededData() {
    if (localStorage.getItem(STORAGE_KEYS.SEEDED) && this.invoices.length > 0) {
      return;
    }

    // 1. Initial Fee Structures
    const initialStructures: FeeStructureConfig[] = [
      {
        id: 'FS-CSE-S6',
        programCode: 'BTECH_CSE',
        programName: 'B.Tech in Computer Science & Engineering',
        department: 'Computer Science and Engineering',
        semester: 6,
        academicYear: '2026-2027',
        breakdown: [
          { name: 'Semester Tuition Fee', category: 'Tuition', amount: 80000 },
          { name: 'End-Semester SEE Examination Fee', category: 'Examination', amount: 5000 },
          { name: 'Advanced Distributed Systems Lab Consumables', category: 'Laboratory', amount: 5000 },
          { name: 'Central OPAC & IEEE Digital Library Fee', category: 'Library', amount: 2000 },
          { name: 'Campus Infrastructure & Tech Development', category: 'Development', amount: 8000 },
        ],
        totalBaseFee: 100000,
        hostelFeeOptional: 45000,
        transportFeeOptional: 18000,
        dueDate: '2026-12-15',
        lateFeePerDay: 150,
        installmentsAllowed: true,
        installmentCount: 3,
        published: true,
        updatedAt: '2026-08-01T10:00:00Z',
      },
      {
        id: 'FS-ECE-S6',
        programCode: 'BTECH_ECE',
        programName: 'B.Tech in Electronics & Communication',
        department: 'Electronics & Communication',
        semester: 6,
        academicYear: '2026-2027',
        breakdown: [
          { name: 'Semester Tuition Fee', category: 'Tuition', amount: 75000 },
          { name: 'Examination Fee', category: 'Examination', amount: 5000 },
          { name: 'Embedded Systems & VLSI Lab Fee', category: 'Laboratory', amount: 6000 },
          { name: 'Library Resource Access', category: 'Library', amount: 2000 },
          { name: 'Campus Development Fee', category: 'Development', amount: 7000 },
        ],
        totalBaseFee: 95000,
        hostelFeeOptional: 45000,
        transportFeeOptional: 18000,
        dueDate: '2026-12-15',
        lateFeePerDay: 150,
        installmentsAllowed: true,
        installmentCount: 3,
        published: true,
        updatedAt: '2026-08-01T10:00:00Z',
      },
    ];

    // 2. Initial Student Invoices
    const primaryStudentInvoice: StudentFeeInvoice = {
      id: 'INV-2026-0001',
      invoiceNumber: 'SC-INV-2026-000001',
      studentId: 'SC20260001',
      studentName: 'Saiteja Ginne',
      rollNumber: '23011A0501',
      department: 'Computer Science and Engineering',
      course: 'B.Tech Computer Science & Engineering',
      semester: 6,
      academicYear: '2026-2027',
      category: 'Regular',
      hostelSubscribed: false,
      transportSubscribed: false,
      items: [
        { name: 'Semester Tuition Fee', category: 'Tuition', amount: 80000 },
        { name: 'End-Semester SEE Examination Fee', category: 'Examination', amount: 5000 },
        { name: 'Advanced Cloud Lab Consumables', category: 'Laboratory', amount: 5000 },
        { name: 'Central OPAC & IEEE Digital Library Fee', category: 'Library', amount: 2000 },
        { name: 'Campus Infrastructure & Tech Development', category: 'Development', amount: 8000 },
      ],
      breakdown: [
        { headId: 'h-1', name: 'Semester Tuition Fee', title: 'Semester Tuition Fee', category: 'Tuition', amount: 80000 },
        { headId: 'h-2', name: 'End-Semester SEE Examination Fee', title: 'End-Semester SEE Examination Fee', category: 'Examination', amount: 5000 },
        { headId: 'h-3', name: 'Advanced Cloud Lab Consumables', title: 'Advanced Cloud Lab Consumables', category: 'Laboratory', amount: 5000 },
        { headId: 'h-4', name: 'Central OPAC & IEEE Digital Library Fee', title: 'Central OPAC & IEEE Digital Library Fee', category: 'Library', amount: 2000 },
        { headId: 'h-5', name: 'Campus Infrastructure & Tech Development', title: 'Campus Infrastructure & Tech Development', category: 'Development', amount: 8000 },
      ],
      grossFee: 100000,
      grossAmount: 100000,
      scholarshipDiscount: 10000,
      scholarshipDeduction: 10000,
      scholarshipName: 'Merit Excellence Fellowship (Top 5% CGPA)',
      concessionAmount: 0,
      lateFines: 0,
      netPayable: 90000,
      paidAmount: 50000,
      balanceAmount: 40000,
      outstandingBalance: 40000,
      dueDate: '2026-12-15',
      status: 'Partially Paid',
      installments: [
        {
          id: 'INST-01',
          installmentNumber: 1,
          title: '1st Installment (Advance Academic)',
          amount: 30000,
          dueDate: '2026-08-15',
          paidAmount: 30000,
          balanceAmount: 0,
          status: 'Paid',
        },
        {
          id: 'INST-02',
          installmentNumber: 2,
          title: '2nd Installment (Mid-Term Laboratory & CIE)',
          amount: 30000,
          dueDate: '2026-10-15',
          paidAmount: 20000,
          balanceAmount: 10000,
          status: 'Partially Paid',
        },
        {
          id: 'INST-03',
          installmentNumber: 3,
          title: '3rd Installment (Final SEE Exam Clearance)',
          amount: 30000,
          dueDate: '2026-12-15',
          paidAmount: 0,
          balanceAmount: 30000,
          status: 'Due',
        },
      ],
      createdAt: '2026-08-01T09:00:00Z',
      lastPaymentDate: '2026-10-12T14:30:00Z',
    };

    // 3. Initial Transactions
    const initialTransactions: PaymentTransactionRecord[] = [
      {
        id: 'TXN-9021',
        receiptNumber: 'SC-REC-2026-000018',
        orderId: 'ORDER-2026-8801',
        invoiceId: 'INV-2026-0001',
        studentId: 'SC20260001',
        studentName: 'Saiteja Ginne',
        rollNumber: '23011A0501',
        department: 'Computer Science and Engineering',
        semester: 6,
        amount: 30000,
        currency: 'INR',
        method: 'UPI',
        status: 'SUCCESS',
        gatewayTransactionId: 'pay_UPI_99281726351',
        gatewaySignature: 'sig_sha256_mock_a89f9210c441',
        paymentTimestamp: '2026-08-12T11:20:45Z',
        payerVpaOrMaskedCard: 'saiteja@okaxis',
        payerEmail: 'saiteja.ginne@smartcampus.edu',
        installmentId: 'INST-01',
        remarks: '1st Academic Installment Clearance',
      },
      {
        id: 'TXN-9042',
        receiptNumber: 'SC-REC-2026-000042',
        orderId: 'ORDER-2026-9104',
        invoiceId: 'INV-2026-0001',
        studentId: 'SC20260001',
        studentName: 'Saiteja Ginne',
        rollNumber: '23011A0501',
        department: 'Computer Science and Engineering',
        semester: 6,
        amount: 20000,
        currency: 'INR',
        method: 'Net Banking',
        status: 'SUCCESS',
        gatewayTransactionId: 'pay_NB_HDFC_881920311',
        gatewaySignature: 'sig_sha256_mock_c19e83021b',
        paymentTimestamp: '2026-10-12T14:30:00Z',
        payerVpaOrMaskedCard: 'HDFC Corporate NetBanking',
        payerEmail: 'saiteja.ginne@smartcampus.edu',
        installmentId: 'INST-02',
        remarks: '2nd Installment Partial Payment',
      },
    ];

    // 4. Initial Scholarship Types
    const initialScholarshipTypes: ScholarshipTypeConfig[] = [
      {
        id: 'SCH-MERIT',
        name: 'University Academic Excellence Merit Fellowship',
        category: 'Merit',
        discountAmount: 10000,
        minCgpaRequirement: 8.5,
        description: 'Awarded to top 5% performers in previous academic year semester examinations.',
        active: true,
      },
      {
        id: 'SCH-NEED',
        name: 'Economically Weaker Section (EWS) Financial Grant',
        category: 'Need-Based',
        discountAmount: 15000,
        minCgpaRequirement: 7.0,
        annualFamilyIncomeCeiling: 300000,
        description: 'Need-based tuition grant for eligible students with verified family income certificate.',
        active: true,
      },
      {
        id: 'SCH-SPORTS',
        name: 'Inter-University Sports Champion Concession',
        category: 'Sports Excellence',
        discountAmount: 12000,
        minCgpaRequirement: 6.5,
        description: 'Special fee waiver for athletes representing the institution at state/national games.',
        active: true,
      },
    ];

    this.structures = initialStructures;
    this.invoices = [primaryStudentInvoice];
    this.transactions = initialTransactions;
    this.orders = [];
    this.refunds = [];
    this.scholarshipTypes = initialScholarshipTypes;
    this.scholarshipApps = [];

    this.saveAll();
    localStorage.setItem(STORAGE_KEYS.SEEDED, 'true');
  }

  // ==========================================
  // STUDENT INVOICES & LEDGER
  // ==========================================
  public getInvoiceForStudent(studentId: string): StudentFeeInvoice {
    this.loadData();
    const inv = this.invoices.find((i) => i.studentId === studentId);
    if (inv) return inv;

    // Create default invoice if missing
    const defaultInv: StudentFeeInvoice = {
      id: `INV-2026-${Date.now().toString().slice(-4)}`,
      invoiceNumber: `SC-INV-2026-${Math.floor(Math.random() * 90000 + 10000)}`,
      studentId,
      studentName: 'Student Candidate',
      rollNumber: studentId,
      department: 'Computer Science and Engineering',
      course: 'B.Tech CSE',
      semester: 6,
      academicYear: '2026-2027',
      category: 'Regular',
      hostelSubscribed: false,
      transportSubscribed: false,
      items: [
        { name: 'Tuition Fee', category: 'Tuition', amount: 80000 },
        { name: 'Examination Fee', category: 'Examination', amount: 5000 },
        { name: 'Laboratory Consumables', category: 'Laboratory', amount: 5000 },
        { name: 'Library Fee', category: 'Library', amount: 2000 },
        { name: 'Development Fee', category: 'Development', amount: 8000 },
      ],
      breakdown: [
        { headId: 'h-1', name: 'Tuition Fee', title: 'Tuition Fee', category: 'Tuition', amount: 80000 },
        { headId: 'h-2', name: 'Examination Fee', title: 'Examination Fee', category: 'Examination', amount: 5000 },
        { headId: 'h-3', name: 'Laboratory Consumables', title: 'Laboratory Consumables', category: 'Laboratory', amount: 5000 },
        { headId: 'h-4', name: 'Library Fee', title: 'Library Fee', category: 'Library', amount: 2000 },
        { headId: 'h-5', name: 'Development Fee', title: 'Development Fee', category: 'Development', amount: 8000 },
      ],
      grossFee: 100000,
      grossAmount: 100000,
      scholarshipDiscount: 10000,
      scholarshipDeduction: 10000,
      scholarshipName: 'Merit Academic Fellowship',
      concessionAmount: 0,
      lateFines: 0,
      netPayable: 90000,
      paidAmount: 50000,
      balanceAmount: 40000,
      outstandingBalance: 40000,
      dueDate: '2026-12-15',
      status: 'Partially Paid',
      installments: [
        {
          id: 'INST-01',
          installmentNumber: 1,
          title: '1st Installment (Advance Academic)',
          amount: 30000,
          dueDate: '2026-08-15',
          paidAmount: 30000,
          balanceAmount: 0,
          status: 'Paid',
        },
        {
          id: 'INST-02',
          installmentNumber: 2,
          title: '2nd Installment (Mid-Term Laboratory & CIE)',
          amount: 30000,
          dueDate: '2026-10-15',
          paidAmount: 20000,
          balanceAmount: 10000,
          status: 'Partially Paid',
        },
        {
          id: 'INST-03',
          installmentNumber: 3,
          title: '3rd Installment (Final SEE Exam Clearance)',
          amount: 30000,
          dueDate: '2026-12-15',
          paidAmount: 0,
          balanceAmount: 30000,
          status: 'Due',
        },
      ],
      createdAt: new Date().toISOString(),
    };

    this.invoices.push(defaultInv);
    this.saveAll();
    return defaultInv;
  }

  public getAllInvoices(): StudentFeeInvoice[] {
    this.loadData();
    return [...this.invoices];
  }

  // ==========================================
  // FEE STRUCTURE CONFIGURATION (ADMIN)
  // ==========================================
  public getFeeStructures(): FeeStructureConfig[] {
    this.loadData();
    return [...this.structures];
  }

  public createFeeStructure(payload: Omit<FeeStructureConfig, 'id' | 'updatedAt'>): FeeStructureConfig {
    this.loadData();
    const newConfig: FeeStructureConfig = {
      id: `FS-${payload.programCode}-S${payload.semester}-${Date.now().toString().slice(-4)}`,
      ...payload,
      updatedAt: new Date().toISOString(),
    };

    this.structures.unshift(newConfig);
    this.saveAll();
    this.emitUpdate();
    return newConfig;
  }

  public updateFeeStructure(id: string, updates: Partial<FeeStructureConfig>): FeeStructureConfig {
    this.loadData();
    const config = this.structures.find((s) => s.id === id);
    if (!config) throw new Error('Fee Structure not found.');

    Object.assign(config, updates, { updatedAt: new Date().toISOString() });
    this.saveAll();
    this.emitUpdate();
    return config;
  }

  // ==========================================
  // ONLINE PAYMENT GATEWAY & VERIFICATION
  // ==========================================
  public createPaymentOrder(payload: {
    invoiceId?: string;
    studentId: string;
    studentName: string;
    rollNumber?: string;
    department?: string;
    semester?: number | string;
    academicYear?: string;
    amount: number;
    currency?: 'INR' | 'USD';
    purpose?: string;
    installmentId?: string;
    installmentTitle?: string;
  }): PaymentOrder {
    this.loadData();
    let invoice = payload.invoiceId ? this.invoices.find((i) => i.id === payload.invoiceId) : null;
    if (!invoice) {
      invoice = this.invoices.find((i) => i.studentId === payload.studentId);
    }

    if (payload.amount <= 0) {
      throw new Error('Payment amount must be greater than zero.');
    }

    const orderId = `ORDER-2026-${Date.now().toString().slice(-6)}`;
    const order: PaymentOrder = {
      orderId,
      id: orderId,
      invoiceId: invoice ? invoice.id : (payload.invoiceId || `INV-${payload.studentId}`),
      studentId: payload.studentId,
      studentName: payload.studentName,
      amount: payload.amount,
      currency: payload.currency || 'INR',
      purpose: payload.purpose || (payload.installmentTitle ? `Installment: ${payload.installmentTitle}` : 'Semester Academic Fee'),
      installmentId: payload.installmentId,
      installmentTitle: payload.installmentTitle,
      createdTimestamp: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1800000).toISOString(), // 30 min window
      signatureSalt: `salt_sec_${Math.random().toString(36).substring(2, 12)}`,
    };

    this.orders.unshift(order);
    this.saveAll();
    return order;
  }

  public async verifyAndProcessPayment(payload: {
    orderId: string;
    paymentMethod: PaymentMethod | string;
    payerDetails?: {
      email?: string;
      phone?: string;
      vpaOrMaskedCard?: string;
      [key: string]: any;
    };
    paymentDetails?: any;
    simulationStatus?: 'SUCCESS' | 'FAILED';
    simulateFailure?: boolean;
  }): Promise<{ transaction: PaymentTransactionRecord; success: boolean; message: string; error?: string }> {
    this.loadData();
    const order = this.orders.find((o) => o.orderId === payload.orderId || o.id === payload.orderId);
    if (!order) throw new Error('Order expired or invalid.');

    let invoice = this.invoices.find((i) => i.id === order.invoiceId || i.studentId === order.studentId);
    if (!invoice) {
      invoice = this.getInvoiceForStudent(order.studentId);
    }

    const isFailure = payload.simulateFailure === true || payload.simulationStatus === 'FAILED';

    let normMethod: PaymentMethod = 'UPI';
    const rawMethod = String(payload.paymentMethod).toUpperCase();
    if (rawMethod.includes('CARD')) normMethod = 'Card';
    else if (rawMethod.includes('NET') || rawMethod.includes('BANK')) normMethod = 'NetBanking';
    else if (rawMethod.includes('WALLET')) normMethod = 'Wallet';
    else if (rawMethod.includes('CASH')) normMethod = 'Cash';
    else if (rawMethod.includes('DEMAND') || rawMethod.includes('DD')) normMethod = 'DemandDraft';
    else if (rawMethod.includes('UPI')) normMethod = 'UPI';

    const payer = payload.payerDetails || payload.paymentDetails || {};

    if (isFailure) {
      const failedTx: PaymentTransactionRecord = {
        id: `TXN-${Date.now().toString().slice(-6)}`,
        receiptNumber: `SC-FAIL-${Date.now().toString().slice(-6)}`,
        orderId: order.orderId,
        invoiceId: invoice.id,
        studentId: invoice.studentId,
        studentName: invoice.studentName,
        rollNumber: invoice.rollNumber,
        department: invoice.department,
        semester: invoice.semester,
        amount: order.amount,
        currency: order.currency,
        method: normMethod,
        status: 'FAILED',
        gatewayTransactionId: `gate_fail_${Date.now()}`,
        gatewaySignature: `sig_err_${order.signatureSalt}`,
        paymentTimestamp: new Date().toISOString(),
        payerEmail: payer.email,
        payerPhone: payer.phone,
        payerVpaOrMaskedCard: payer.vpaOrMaskedCard || payer.vpa || payer.cardNumber,
        installmentId: order.installmentId,
        remarks: 'Payment failed at bank gateway. Transaction declined.',
      };

      this.transactions.unshift(failedTx);
      this.saveAll();
      this.emitUpdate();
      return {
        transaction: failedTx,
        success: false,
        message: 'Transaction was declined by the bank gateway.',
        error: 'Transaction was declined by the bank gateway.',
      };
    }

    // SUCCESSFUL TRANSACTION WORKFLOW
    const receiptNum = `SC-REC-2026-${(this.transactions.length + 43).toString().padStart(6, '0')}`;
    const txId = `TXN-${Date.now().toString().slice(-6)}`;

    const newTx: PaymentTransactionRecord = {
      id: txId,
      receiptNumber: receiptNum,
      orderId: order.orderId,
      invoiceId: invoice.id,
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      rollNumber: invoice.rollNumber,
      department: invoice.department,
      semester: invoice.semester,
      amount: order.amount,
      currency: order.currency,
      method: normMethod,
      status: 'SUCCESS',
      gatewayTransactionId: `pay_${normMethod.replace(/\s+/g, '')}_${Date.now()}`,
      gatewaySignature: `sig_verified_${order.signatureSalt}_sha256`,
      paymentTimestamp: new Date().toISOString(),
      payerEmail: payer.email || `${invoice.rollNumber.toLowerCase()}@smartcampus.edu`,
      payerPhone: payer.phone || '+91 98480 12345',
      payerVpaOrMaskedCard: payer.vpaOrMaskedCard || payer.vpa || payer.cardNumber || (normMethod === 'Cash' ? 'Cash Collection Desk' : undefined),
      installmentId: order.installmentId,
      remarks: payer.notes || order.installmentTitle || 'Fee payment clearance',
    };

    // Update invoice math
    invoice.paidAmount += order.amount;
    invoice.balanceAmount = Math.max(0, invoice.netPayable - invoice.paidAmount);
    invoice.outstandingBalance = invoice.balanceAmount;
    invoice.status = invoice.balanceAmount === 0 ? 'Paid' : 'Partially Paid';
    invoice.lastPaymentDate = newTx.paymentTimestamp;

    // Update installment if specified, or auto-allocate
    if (order.installmentId) {
      const inst = invoice.installments.find((i) => i.id === order.installmentId);
      if (inst) {
        inst.paidAmount = (inst.paidAmount || 0) + order.amount;
        inst.balanceAmount = Math.max(0, inst.amount - inst.paidAmount);
        inst.status = inst.balanceAmount === 0 ? 'Paid' : 'Partially Paid';
      }
    } else {
      let remainingCredit = order.amount;
      for (const inst of invoice.installments) {
        if (remainingCredit <= 0) break;
        const currentBal = inst.balanceAmount ?? inst.amount ?? 0;
        if (currentBal > 0) {
          const allocation = Math.min(currentBal, remainingCredit);
          inst.paidAmount = (inst.paidAmount || 0) + allocation;
          inst.balanceAmount = Math.max(0, currentBal - allocation);
          inst.status = inst.balanceAmount === 0 ? 'Paid' : 'Partially Paid';
          remainingCredit -= allocation;
        }
      }
    }

    this.transactions.unshift(newTx);
    this.saveAll();

    // Auto store receipt blob in IndexedDB via fileStorageService
    try {
      const receiptHtml = this.generatePrintableReceiptHtml(newTx);
      const receiptBlob = new Blob([receiptHtml], { type: 'text/html' });
      const receiptFile = new File([receiptBlob], `${newTx.receiptNumber}_Fee_Receipt.html`, {
        type: 'text/html',
      });

      await fileStorageService.uploadFile(receiptFile, {
        module: 'fees',
        recordId: newTx.studentId,
        department: invoice.department,
        uploaderId: 'SYS-BURSAR',
        uploaderName: 'Office of Bursar',
        uploaderRole: 'admin',
        description: `Official Tuition Receipt #${newTx.receiptNumber} for ₹${newTx.amount.toLocaleString()}`,
      });
    } catch (e) {
      console.warn('Could not store receipt in fileStorageService', e);
    }

    this.emitUpdate();
    return {
      transaction: newTx,
      success: true,
      message: `Payment of ₹${order.amount.toLocaleString()} confirmed. Official Receipt #${newTx.receiptNumber} issued.`,
    };
  }

  // ==========================================
  // TRANSACTIONS & RECEIPTS
  // ==========================================
  public getTransactions(filters?: { studentId?: string; status?: PaymentStatus; semester?: number }): PaymentTransactionRecord[] {
    this.loadData();
    let list = [...this.transactions];
    if (filters?.studentId) list = list.filter((t) => t.studentId === filters.studentId);
    if (filters?.status) list = list.filter((t) => t.status === filters.status);
    if (filters?.semester) list = list.filter((t) => t.semester === filters.semester);
    return list;
  }

  public getTransactionByReceipt(receiptNumber: string): PaymentTransactionRecord | null {
    this.loadData();
    return this.transactions.find((t) => t.receiptNumber === receiptNumber) || null;
  }

  // ==========================================
  // CRITICAL REQUIREMENT: PROFESSIONAL PDF / PRINTABLE RECEIPT
  // ==========================================
  public generatePrintableReceiptHtml(tx: PaymentTransactionRecord): string {
    const invoice = this.getInvoiceForStudent(tx.studentId);
    const dateFormatted = new Date(tx.paymentTimestamp).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Smart Campus University - Official Payment Receipt ${tx.receiptNumber}</title>
  <style>
    @page { size: A4; margin: 15mm; }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      margin: 0;
      padding: 24px;
      color: #0f172a;
      background: #ffffff;
      line-height: 1.4;
    }
    .receipt-container {
      max-width: 800px;
      margin: 0 auto;
      border: 2px solid #059669;
      border-radius: 16px;
      padding: 32px;
      position: relative;
      background: #ffffff;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .logo-badge {
      width: 56px;
      height: 56px;
      background: #064e3b;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #34d399;
      font-weight: 900;
      font-size: 24px;
    }
    .univ-name {
      font-size: 20px;
      font-weight: 800;
      color: #064e3b;
      letter-spacing: -0.5px;
      margin: 0;
    }
    .univ-sub {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }
    .receipt-badge {
      text-align: right;
    }
    .receipt-title {
      font-size: 14px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: #059669;
      margin: 0;
    }
    .receipt-no {
      font-family: monospace;
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      margin-top: 4px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 24px;
      font-size: 12px;
    }
    .meta-col div {
      margin-bottom: 6px;
    }
    .meta-label {
      color: #64748b;
      display: inline-block;
      width: 130px;
    }
    .meta-value {
      font-weight: 600;
      color: #0f172a;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      font-size: 12px;
    }
    th {
      background: #064e3b;
      color: #ffffff;
      text-align: left;
      padding: 10px 12px;
      font-weight: 600;
    }
    td {
      padding: 10px 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    .text-right { text-align: right; }
    .amount-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 24px;
    }
    .amount-words {
      font-size: 11px;
      color: #065f46;
      font-weight: 600;
    }
    .amount-paid {
      font-size: 24px;
      font-weight: 900;
      color: #064e3b;
      font-family: monospace;
    }
    .footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
      font-size: 10px;
      color: #64748b;
    }
    .qr-mock {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 72px;
      height: 72px;
      border: 2px dashed #059669;
      border-radius: 8px;
      color: #059669;
      font-family: monospace;
      font-size: 10px;
      text-align: center;
    }
    .stamp {
      text-align: center;
      border: 2px solid #059669;
      border-radius: 8px;
      padding: 8px 16px;
      color: #064e3b;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 9px;
      letter-spacing: 1px;
    }
    @media print {
      body { padding: 0; background: none; }
      .receipt-container { box-shadow: none; border-color: #000; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <div class="header">
      <div class="brand">
        <div class="logo-badge">SC</div>
        <div>
          <h1 class="univ-name">SMART CAMPUS UNIVERSITY</h1>
          <div class="univ-sub">Autonomous Institution • Approved by AICTE & UGC • NAAC A++ Grade</div>
          <div class="univ-sub">Administrative Block, Academic Way, Tech City • Bursar Office: finance@smartcampus.edu</div>
        </div>
      </div>
      <div class="receipt-badge">
        <div class="receipt-title">Official Fee Receipt</div>
        <div class="receipt-no">${tx.receiptNumber}</div>
        <div style="font-size: 10px; color: #64748b; margin-top: 2px;">STATUS: <strong style="color: #059669;">CONFIRMED & SETTLED</strong></div>
      </div>
    </div>

    <div class="meta-grid">
      <div class="meta-col">
        <div><span class="meta-label">Student Name:</span> <span class="meta-value">${tx.studentName}</span></div>
        <div><span class="meta-label">Student ID:</span> <span class="meta-value">${tx.studentId}</span></div>
        <div><span class="meta-label">Roll Number:</span> <span class="meta-value">${tx.rollNumber}</span></div>
        <div><span class="meta-label">Department:</span> <span class="meta-value">${tx.department}</span></div>
      </div>
      <div class="meta-col">
        <div><span class="meta-label">Payment Date:</span> <span class="meta-value">${dateFormatted}</span></div>
        <div><span class="meta-label">Transaction Ref:</span> <span class="meta-value" style="font-family:monospace;">${tx.gatewayTransactionId}</span></div>
        <div><span class="meta-label">Payment Method:</span> <span class="meta-value">${tx.method} (${tx.payerVpaOrMaskedCard || 'Online Gateway'})</span></div>
        <div><span class="meta-label">Academic Semester:</span> <span class="meta-value">Semester ${tx.semester} (2026-2027)</span></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description / Fee Category</th>
          <th>Academic Unit</th>
          <th class="text-right">Billed Amount</th>
        </tr>
      </thead>
      <tbody>
        ${invoice.items
          .map(
            (item) => `<tr>
          <td>${item.name} (${item.category})</td>
          <td>Semester ${invoice.semester}</td>
          <td class="text-right">₹${item.amount.toLocaleString()}</td>
        </tr>`
          )
          .join('')}
        ${
          invoice.scholarshipDiscount > 0
            ? `<tr style="color: #059669; font-weight: 600;">
          <td>Less: ${invoice.scholarshipName || 'Scholarship Waiver'}</td>
          <td>Special Award</td>
          <td class="text-right">- ₹${invoice.scholarshipDiscount.toLocaleString()}</td>
        </tr>`
            : ''
        }
        <tr style="font-weight: 700; background: #f8fafc;">
          <td colspan="2">Net Total Academic Payable:</td>
          <td class="text-right">₹${invoice.netPayable.toLocaleString()}</td>
        </tr>
      </tbody>
    </table>

    <div class="amount-box">
      <div>
        <div style="font-size: 11px; text-transform: uppercase; color: #065f46; font-weight: 700; letter-spacing: 0.5px;">Amount Paid in This Transaction</div>
        <div class="amount-words">Indian Rupees ${tx.amount.toLocaleString()} Only</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Remaining Dues Balance: <strong>₹${invoice.balanceAmount.toLocaleString()}</strong></div>
      </div>
      <div class="amount-paid">₹${tx.amount.toLocaleString()}</div>
    </div>

    <div class="footer">
      <div>
        <div class="qr-mock">[QR VERIFIED]<br>#${tx.receiptNumber}</div>
        <div style="margin-top: 4px;">Scan to verify tamper-evident hash on University Blockchain Ledger</div>
      </div>
      <div style="text-align: center; max-width: 320px;">
        <div class="stamp">
          <div>Verified & Encrypted by Bursar</div>
          <div>Smart Campus ERP System</div>
        </div>
        <div style="margin-top: 4px;">This is a computer-generated tax & tuition receipt. No manual signature required.</div>
      </div>
    </div>
  </div>
</body>
</html>`;
  }

  // ==========================================
  // REFUND MANAGEMENT
  // ==========================================
  public getRefunds(filters?: { studentId?: string; status?: string }): PaymentRefundRecord[] {
    this.loadData();
    let list = [...this.refunds];
    if (filters?.studentId) list = list.filter((r) => r.studentId === filters.studentId);
    if (filters?.status) list = list.filter((r) => r.status === filters.status);
    return list;
  }

  public requestRefund(payload: {
    transactionId: string;
    studentId: string;
    studentName: string;
    rollNumber: string;
    amount: number;
    reason: string;
    bankAccountNumber?: string;
    bankIfsc?: string;
    accountHolderName?: string;
  }): PaymentRefundRecord {
    this.loadData();
    const tx = this.transactions.find((t) => t.id === payload.transactionId);
    if (!tx) throw new Error('Transaction record not found.');

    const refund: PaymentRefundRecord = {
      id: `REF-2026-${Date.now().toString().slice(-4)}`,
      transactionId: payload.transactionId,
      receiptNumber: tx.receiptNumber,
      studentId: payload.studentId,
      studentName: payload.studentName,
      rollNumber: payload.rollNumber,
      amount: payload.amount,
      reason: payload.reason,
      bankAccountNumber: payload.bankAccountNumber,
      bankIfsc: payload.bankIfsc,
      accountHolderName: payload.accountHolderName,
      requestedDate: new Date().toISOString(),
      status: 'Pending Review',
    };

    tx.status = 'REFUND_REQUESTED';
    this.refunds.unshift(refund);
    this.saveAll();
    this.emitUpdate();
    return refund;
  }

  public reviewRefund(
    refundId: string,
    status: 'Approved' | 'Declined' | 'Credited to Source' | 'Rejected' | 'Credited',
    notes: string = 'Processed by University Bursar Desk',
    reviewedBy: string = 'Finance Administrator'
  ): PaymentRefundRecord {
    this.loadData();
    const ref = this.refunds.find((r) => r.id === refundId);
    if (!ref) throw new Error('Refund record not found.');

    const normalizedStatus: 'Approved' | 'Declined' | 'Credited to Source' =
      status === 'Rejected' ? 'Declined' : status === 'Credited' ? 'Credited to Source' : status;

    ref.status = normalizedStatus;
    ref.adminNotes = notes;
    ref.reviewedBy = reviewedBy;
    ref.reviewedDate = new Date().toISOString();

    if (normalizedStatus === 'Approved' || normalizedStatus === 'Credited to Source') {
      const tx = this.transactions.find((t) => t.id === ref.transactionId);
      if (tx) tx.status = 'REFUNDED';
    }

    this.saveAll();
    this.emitUpdate();
    return ref;
  }

  // ==========================================
  // SCHOLARSHIP MANAGEMENT
  // ==========================================
  public getScholarshipTypes(): ScholarshipTypeConfig[] {
    this.loadData();
    return [...this.scholarshipTypes];
  }

  public getScholarshipApplications(studentId?: string): ScholarshipApplicationRecord[] {
    this.loadData();
    return studentId ? this.scholarshipApps.filter((a) => a.studentId === studentId) : [...this.scholarshipApps];
  }

  public applyScholarship(payload: {
    studentId: string;
    studentName: string;
    rollNumber: string;
    department: string;
    cgpa?: number;
    academicGpa?: number;
    scholarshipId?: string;
    scholarshipTypeId?: string;
    scholarshipName?: string;
    annualFamilyIncome?: number;
    familyAnnualIncome?: number;
    semester?: number | string;
    applicationStatement?: string;
    evidenceDocumentName?: string;
  }): ScholarshipApplicationRecord {
    this.loadData();
    const targetId = payload.scholarshipId || payload.scholarshipTypeId;
    const type = this.scholarshipTypes.find((t) => t.id === targetId) || this.scholarshipTypes[0];

    const app: ScholarshipApplicationRecord = {
      id: `SCH-APP-${Date.now().toString().slice(-4)}`,
      studentId: payload.studentId,
      studentName: payload.studentName,
      rollNumber: payload.rollNumber,
      department: payload.department,
      cgpa: payload.cgpa ?? payload.academicGpa ?? 8.5,
      academicGpa: payload.academicGpa ?? payload.cgpa ?? 8.5,
      scholarshipId: type ? type.id : targetId || 'sch-merit',
      scholarshipName: payload.scholarshipName || (type ? type.name : 'University Scholarship'),
      annualFamilyIncome: payload.annualFamilyIncome ?? payload.familyAnnualIncome ?? 400000,
      familyAnnualIncome: payload.familyAnnualIncome ?? payload.annualFamilyIncome ?? 400000,
      applicationStatement: payload.applicationStatement,
      evidenceDocumentName: payload.evidenceDocumentName,
      status: 'Submitted',
      awardedAmount: type ? type.discountAmount : 15000,
      createdAt: new Date().toISOString(),
      appliedAt: new Date().toISOString(),
    };

    this.scholarshipApps.unshift(app);
    this.saveAll();
    this.emitUpdate();
    return app;
  }

  public reviewScholarship(
    appId: string,
    status: 'Approved' | 'Rejected',
    awardedAmount: number = 10000,
    reviewedBy: string = 'Academic Scholarship Committee'
  ): ScholarshipApplicationRecord {
    this.loadData();
    const app = this.scholarshipApps.find((a) => a.id === appId);
    if (!app) throw new Error('Scholarship application not found.');

    app.status = status;
    app.awardedAmount = awardedAmount;
    app.reviewedBy = reviewedBy;
    app.reviewedAt = new Date().toISOString();

    if (status === 'Approved') {
      // Automatically apply discount to student invoice
      const invoice = this.invoices.find((i) => i.studentId === app.studentId);
      if (invoice) {
        invoice.scholarshipDiscount = awardedAmount;
        invoice.scholarshipDeduction = awardedAmount;
        invoice.scholarshipName = app.scholarshipName;
        invoice.netPayable = Math.max(
          0,
          (invoice.grossFee || invoice.grossAmount || 0) -
            invoice.scholarshipDiscount -
            (invoice.concessionAmount || 0) +
            (invoice.lateFines || 0)
        );
        invoice.balanceAmount = Math.max(0, invoice.netPayable - invoice.paidAmount);
        invoice.outstandingBalance = invoice.balanceAmount;
        invoice.status = invoice.balanceAmount === 0 ? 'Paid' : invoice.paidAmount > 0 ? 'Partially Paid' : 'Due';
      }
    }

    this.saveAll();
    this.emitUpdate();
    return app;
  }

  // ==========================================
  // FINANCIAL ANALYTICS TELEMETRY
  // ==========================================
  public getFinanceAnalytics(): FinanceAnalyticsTelemetry {
    this.loadData();
    const totalGrossGenerated = this.invoices.reduce((sum, i) => sum + i.grossFee, 0);
    const totalCollected = this.transactions.filter((t) => t.status === 'SUCCESS').reduce((sum, t) => sum + t.amount, 0);
    const totalOutstanding = this.invoices.reduce((sum, i) => sum + i.balanceAmount, 0);
    const failedTransactionsCount = this.transactions.filter((t) => t.status === 'FAILED').length;
    const totalRefundsAmount = this.refunds
      .filter((r) => r.status === 'Approved' || r.status === 'Credited to Source')
      .reduce((sum, r) => sum + r.amount, 0);
    const totalScholarshipsAwarded = this.invoices.reduce((sum, i) => sum + i.scholarshipDiscount, 0);

    const collectionEfficiencyPercent =
      totalGrossGenerated > 0 ? Math.round((totalCollected / totalGrossGenerated) * 100) : 78;

    return {
      totalGrossGenerated,
      totalGrossInvoiced: totalGrossGenerated,
      totalCollected,
      totalCollectedToDate: totalCollected,
      totalOutstanding,
      totalOutstandingDues: totalOutstanding,
      pendingTransactionsCount: 2,
      failedTransactionsCount,
      totalRefundsAmount,
      totalScholarshipsAwarded,
      totalScholarshipConcessions: totalScholarshipsAwarded,
      collectionEfficiencyPercent,
      overallCollectionRate: collectionEfficiencyPercent,
      monthlyTrend: [
        { month: 'Jun 2026', collected: 4500000, target: 5000000 },
        { month: 'Jul 2026', collected: 8200000, target: 8000000 },
        { month: 'Aug 2026', collected: 14500000, target: 12000000 },
        { month: 'Sep 2026', collected: 9100000, target: 9500000 },
        { month: 'Oct 2026', collected: 6400000, target: 7000000 },
        { month: 'Nov 2026', collected: 3800000, target: 4500000 },
      ],
      departmentCollection: [
        { department: 'Computer Science & Engineering', collected: 12500000, pending: 2200000 },
        { department: 'Electronics & Communication', collected: 8400000, pending: 1800000 },
        { department: 'Mechanical Engineering', collected: 6200000, pending: 1500000 },
        { department: 'Civil Engineering', collected: 4100000, pending: 1100000 },
        { department: 'Information Technology', collected: 7800000, pending: 1400000 },
      ],
      departmentBreakdown: [
        { department: 'Computer Science & Engineering', collected: 12500000, totalInvoiced: 14700000 },
        { department: 'Electronics & Communication', collected: 8400000, totalInvoiced: 10200000 },
        { department: 'Mechanical Engineering', collected: 6200000, totalInvoiced: 7700000 },
        { department: 'Civil Engineering', collected: 4100000, totalInvoiced: 5200000 },
        { department: 'Information Technology', collected: 7800000, totalInvoiced: 9200000 },
      ],
      categoryDistribution: [
        { category: 'Tuition Fees', amount: 32000000, count: 420 },
        { category: 'Examination Fees', amount: 2100000, count: 420 },
        { category: 'Laboratory Consumables', amount: 2100000, count: 420 },
        { category: 'Library & Online Journals', amount: 840000, count: 420 },
        { category: 'Hostel & Mess Services', amount: 6500000, count: 140 },
        { category: 'Transport Fleet Facility', amount: 2900000, count: 160 },
      ],
      feeHeadDistribution: [
        { category: 'Tuition Fees', totalAmount: 32000000, percentage: 68 },
        { category: 'Hostel & Mess Services', totalAmount: 6500000, percentage: 14 },
        { category: 'Transport Fleet Facility', totalAmount: 2900000, percentage: 6 },
        { category: 'Examination Fees', totalAmount: 2100000, percentage: 4.5 },
        { category: 'Laboratory Consumables', totalAmount: 2100000, percentage: 4.5 },
        { category: 'Library & Online Journals', totalAmount: 840000, percentage: 3 },
      ],
      paymentMethodDistribution: [
        { method: 'UPI (GPay/PhonePe)', count: 312, totalAmount: 18400000 },
        { method: 'Net Banking (HDFC/SBI)', count: 145, totalAmount: 12600000 },
        { method: 'Credit / Debit Cards', count: 88, totalAmount: 7200000 },
        { method: 'Campus Cash Desk / DD', count: 42, totalAmount: 3800000 },
      ],
    };
  }
}

export const financePaymentService = new FinancePaymentService();
