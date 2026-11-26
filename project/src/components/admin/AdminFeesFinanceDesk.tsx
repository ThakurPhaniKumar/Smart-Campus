import React, { useState, useEffect, useMemo } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Download,
  DollarSign,
  Printer,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  FileText,
  X,
  ArrowRight,
  TrendingUp,
  Building2,
  PieChart,
  BarChart3,
  Calendar,
  Check,
  ShieldCheck,
  Award,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Layers,
  Banknote,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { financePaymentService } from '@/services/financePaymentService';
import {
  StudentFeeInvoice,
  FeeStructureConfig,
  PaymentTransactionRecord,
  PaymentRefundRecord,
  ScholarshipApplicationRecord,
  FinanceAnalyticsTelemetry,
} from '@/types/financePayment.types';
import { ReceiptViewerModal } from '../finance/ReceiptViewerModal';

export function AdminFeesFinanceDesk() {
  const { isDarkMode } = useTheme();
  const { notify } = useToast();

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    'analytics' | 'ledger' | 'structures' | 'refunds' | 'scholarships' | 'transactions'
  >('analytics');

  // Core Service Data
  const [analytics, setAnalytics] = useState<FinanceAnalyticsTelemetry>(
    financePaymentService.getFinanceAnalytics()
  );
  const [invoices, setInvoices] = useState<StudentFeeInvoice[]>(
    financePaymentService.getAllInvoices()
  );
  const [structures, setStructures] = useState<FeeStructureConfig[]>(
    financePaymentService.getFeeStructures()
  );
  const [transactions, setTransactions] = useState<PaymentTransactionRecord[]>(
    financePaymentService.getTransactions()
  );
  const [refunds, setRefunds] = useState<PaymentRefundRecord[]>(
    financePaymentService.getRefunds()
  );
  const [scholarshipApps, setScholarshipApps] = useState<ScholarshipApplicationRecord[]>(
    financePaymentService.getScholarshipApplications()
  );

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals State
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [selectedInvoiceForCollect, setSelectedInvoiceForCollect] = useState<StudentFeeInvoice | null>(
    null
  );
  const [collectAmount, setCollectAmount] = useState<number>(0);
  const [collectMethod, setCollectMethod] = useState<'cash' | 'cheque' | 'dd' | 'pos'>('cash');
  const [collectRemarks, setCollectRemarks] = useState('Offline bursar cash counter collection');

  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
  const [newStructureForm, setNewStructureForm] = useState({
    academicYear: '2026-27',
    department: 'Computer Science and Engineering',
    course: 'B.Tech CSE',
    semester: 6,
    tuitionFee: 45000,
    examinationFee: 3500,
    libraryFee: 1500,
    laboratoryFee: 5000,
    hostelFee: 0,
    transportFee: 0,
    developmentFee: 3000,
    sportsFee: 1000,
    studentCategory: 'General',
  });

  const [activeReceiptModalTx, setActiveReceiptModalTx] = useState<PaymentTransactionRecord | null>(
    null
  );

  // Reload state and subscribe to changes
  const reloadData = () => {
    setAnalytics(financePaymentService.getFinanceAnalytics());
    setInvoices(financePaymentService.getAllInvoices());
    setStructures(financePaymentService.getFeeStructures());
    setTransactions(financePaymentService.getTransactions());
    setRefunds(financePaymentService.getRefunds());
    setScholarshipApps(financePaymentService.getScholarshipApplications());
  };

  useEffect(() => {
    reloadData();
    const unsub = financePaymentService.subscribe(() => {
      reloadData();
    });
    return () => unsub();
  }, []);

  // Filtered Invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchSearch =
        inv.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.rollNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.department.toLowerCase().includes(searchQuery.toLowerCase());
      const matchDept = deptFilter === 'ALL' || inv.department === deptFilter;
      const matchStatus = statusFilter === 'ALL' || inv.status === statusFilter;
      return matchSearch && matchDept && matchStatus;
    });
  }, [invoices, searchQuery, deptFilter, statusFilter]);

  // Handlers
  const handleOpenCollect = (inv: StudentFeeInvoice) => {
    setSelectedInvoiceForCollect(inv);
    setCollectAmount(inv.outstandingBalance ?? inv.balanceAmount ?? 0);
    setIsCollectModalOpen(true);
  };

  const handleRecordOfflinePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForCollect || collectAmount <= 0) return;

    try {
      const order = financePaymentService.createPaymentOrder({
        studentId: selectedInvoiceForCollect.studentId,
        studentName: selectedInvoiceForCollect.studentName,
        rollNumber: selectedInvoiceForCollect.rollNumber,
        department: selectedInvoiceForCollect.department,
        semester: selectedInvoiceForCollect.semester,
        academicYear: selectedInvoiceForCollect.academicYear,
        amount: Number(collectAmount),
        purpose: `Offline Cash Desk - ${selectedInvoiceForCollect.department} (Sem ${selectedInvoiceForCollect.semester})`,
      });

      const res = await financePaymentService.verifyAndProcessPayment({
        orderId: order.id || order.orderId || '',
        paymentMethod: 'cash',
        paymentDetails: {
          bursarMethod: collectMethod,
          remarks: collectRemarks,
          collectedBy: 'Chief Accounts Officer (Bursar Treasury)',
        },
      });

      if (res.transaction) {
        setIsCollectModalOpen(false);
        setActiveReceiptModalTx(res.transaction);
        notify(
          `Offline payment of ₹${Number(collectAmount).toLocaleString('en-IN')} recorded! Receipt #${
            res.transaction.receiptNumber
          } generated.`
        );
        reloadData();
      }
    } catch (err: any) {
      notify(err.message || 'Payment recording failed');
    }
  };

  const handleCreateStructure = (e: React.FormEvent) => {
    e.preventDefault();
    const tuition = Number(newStructureForm.tuitionFee);
    const exam = Number(newStructureForm.examinationFee);
    const lib = Number(newStructureForm.libraryFee);
    const lab = Number(newStructureForm.laboratoryFee);
    const hostel = Number(newStructureForm.hostelFee);
    const transport = Number(newStructureForm.transportFee);
    const dev = Number(newStructureForm.developmentFee);
    const sports = Number(newStructureForm.sportsFee);
    const total = tuition + exam + lib + lab + hostel + transport + dev + sports;

    financePaymentService.createFeeStructure({
      academicYear: newStructureForm.academicYear,
      department: newStructureForm.department,
      course: newStructureForm.course,
      semester: Number(newStructureForm.semester),
      totalBaseFee: total,
      tuitionFee: tuition,
      examinationFee: exam,
      libraryFee: lib,
      laboratoryFee: lab,
      hostelFee: hostel,
      transportFee: transport,
      developmentFee: dev,
      sportsFee: sports,
      studentCategory: newStructureForm.studentCategory,
      isActive: true,
    });

    setIsStructureModalOpen(false);
    notify('New university fee structure configured and published successfully.');
    reloadData();
  };

  const handleReviewRefund = (refundId: string, status: 'Approved' | 'Rejected' | 'Credited') => {
    financePaymentService.reviewRefund(
      refundId,
      status,
      status === 'Approved' ? 'REF-GATEWAY-' + Date.now().toString().slice(-6) : undefined,
      `Reviewed and verified by Comptroller of Finance on ${new Date().toLocaleDateString()}`
    );
    notify(`Refund request #${refundId} marked as ${status}.`);
    reloadData();
  };

  const handleReviewScholarship = (
    appId: string,
    status: 'Approved' | 'Rejected',
    awardAmount?: number
  ) => {
    financePaymentService.reviewScholarship(
      appId,
      status,
      awardAmount,
      'Approved under Vice-Chancellor Academic Excellence Scholarship Scheme 2026-27'
    );
    notify(
      `Scholarship application ${appId} marked as ${status}. Student invoice auto-recalculated!`
    );
    reloadData();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* ── Top Executive Banner ── */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 md:p-8 transition-all shadow-xl ${
          isDarkMode
            ? 'border-emerald-900/40 bg-gradient-to-br from-[#07130e] via-[#0b1f17] to-[#040a07] text-white'
            : 'border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/40 text-slate-900'
        }`}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-3 py-0.5 text-xs font-bold text-emerald-400">
                OFFICE OF THE COMPTROLLER & BURSAR
              </span>
              <span className="text-xs text-slate-400 font-medium">
                University Treasury & Financial Administration
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">
              Institutional Fees, Collections & Treasury Desk
            </h1>
            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              Real-time university fee collection telemetry, fee structure management, student
              ledger accounts, cash desk collection, online payment auditing, refunds, and
              scholarship concessions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setIsStructureModalOpen(true)}
              type="button"
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-950/40 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Configure Fee Structure</span>
            </button>
            <button
              onClick={() => {
                const csvData =
                  'Receipt,Student,Roll,Amount,Date,Method,Status\n' +
                  transactions
                    .map(
                      (t) =>
                        `${t.receiptNumber},"${t.studentName}",${t.rollNumber},${t.amount},${t.createdAt},${t.paymentMethod},${t.status}`
                    )
                    .join('\n');
                const blob = new Blob([csvData], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `smart_campus_treasury_ledger_${Date.now()}.csv`;
                a.click();
                URL.revokeObjectURL(url);
                notify('University treasury audit ledger exported as CSV.');
              }}
              type="button"
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>Export Treasury Audit</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Top Executive KPI Metrics ── */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Invoiced</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black mt-2 text-white font-mono">
            ₹{((analytics.totalGrossInvoiced ?? analytics.totalGrossGenerated ?? 0) / 100000).toFixed(2)}L
          </div>
          <p className="text-[10px] text-slate-400 mt-0.5">Across All Departments</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-400 text-xs font-semibold">
            <span>Total Collected</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black mt-2 text-emerald-300 font-mono">
            ₹{((analytics.totalCollectedToDate ?? analytics.totalCollected ?? 0) / 100000).toFixed(2)}L
          </div>
          <p className="text-[10px] text-emerald-400 mt-0.5">{analytics.overallCollectionRate ?? analytics.collectionEfficiencyPercent ?? 0}% Recovery</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-amber-400 text-xs font-semibold">
            <span>Outstanding Dues</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black mt-2 text-amber-300 font-mono">
            ₹{((analytics.totalOutstandingDues ?? analytics.totalOutstanding ?? 0) / 100000).toFixed(2)}L
          </div>
          <p className="text-[10px] text-amber-400/80 mt-0.5">Pending Installments</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Scholarships Awarded</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black mt-2 text-white font-mono">
            ₹{((analytics.totalScholarshipConcessions ?? analytics.totalScholarshipsAwarded ?? 0) / 100000).toFixed(2)}L
          </div>
          <p className="text-[10px] text-emerald-400 mt-0.5">Merit & Need Waivers</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Pending Refunds</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black mt-2 text-white font-mono">
            {refunds.filter((r) => r.status === 'Pending').length}
          </div>
          <p className="text-[10px] text-amber-400 mt-0.5">Petitions in Review</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-all ${
            isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Online Gateways</span>
            <CreditCard className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black mt-2 text-emerald-300 font-mono">
            {transactions.length}
          </div>
          <p className="text-[10px] text-emerald-400 mt-0.5">Settled Transactions</p>
        </div>
      </div>

      {/* ── Sub-Navigation Tabs ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-emerald-900/30 scrollbar-none">
        {[
          { id: 'analytics', label: 'Treasury Analytics & Trends', icon: BarChart3 },
          { id: 'ledger', label: 'Student Accounts Ledger', icon: Banknote, badge: invoices.length },
          { id: 'structures', label: 'Fee Structures', icon: Layers, badge: structures.length },
          {
            id: 'refunds',
            label: 'Refunds Review Desk',
            icon: AlertTriangle,
            badge: refunds.filter((r) => r.status === 'Pending').length,
          },
          {
            id: 'scholarships',
            label: 'Scholarship Applications',
            icon: Award,
            badge: scholarshipApps.filter((s) => s.status === 'Pending').length,
          },
          { id: 'transactions', label: 'Audit Trail & Receipts', icon: Receipt, badge: transactions.length },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              type="button"
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all ${
                isActive
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-400'
                  : isDarkMode
                  ? 'bg-[#0c1a14] border border-emerald-900/30 text-slate-300 hover:text-white hover:bg-emerald-950/30'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    isActive ? 'bg-white text-emerald-900' : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 1: TREASURY ANALYTICS & REVENUE CHARTS
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Revenue Breakdown */}
            <div
              className={`p-6 rounded-3xl border space-y-4 ${
                isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between border-b border-emerald-900/30 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  Department-Wise Revenue & Recovery Rate
                </h3>
                <span className="text-xs text-slate-400 font-mono">Academic Year 2026-27</span>
              </div>

              <div className="space-y-4">
                {(analytics.departmentBreakdown || []).map((dept) => {
                  const percent = Math.round((dept.collected / (dept.totalInvoiced || 1)) * 100);
                  return (
                    <div key={dept.department} className="space-y-1.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-white">{dept.department}</span>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-emerald-400">
                            ₹{(dept.collected / 1000).toLocaleString('en-IN')}k
                          </span>
                          <span className="text-slate-500">/</span>
                          <span className="text-slate-400">
                            ₹{(dept.totalInvoiced / 1000).toLocaleString('en-IN')}k
                          </span>
                          <span className="text-emerald-300 font-bold ml-1">({percent}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Fee Head Allocation Distribution */}
            <div
              className={`p-6 rounded-3xl border space-y-4 ${
                isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between border-b border-emerald-900/30 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  Fee Head Revenue Allocation
                </h3>
                <span className="text-xs text-slate-400 font-mono">Gross Collections</span>
              </div>

              <div className="space-y-3">
                {(analytics.feeHeadDistribution || []).map((head) => (
                  <div
                    key={head.category}
                    className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                      isDarkMode ? 'bg-[#08130e] border-emerald-900/20' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-white">{head.category}</div>
                      <div className="text-[10px] text-slate-400">{head.percentage}% of total collections</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-emerald-400 text-sm">
                        ₹{head.totalAmount.toLocaleString('en-IN')}
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 font-medium border border-emerald-500/20">
                        Allocated
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 2: STUDENT ACCOUNTS LEDGER & CASH DESK
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'ledger' && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student name, roll number, or department..."
                className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs border ${
                  isDarkMode
                    ? 'bg-[#0f241a] border-emerald-900/40 text-white placeholder-slate-500 focus:border-emerald-500'
                    : 'bg-white border-slate-300 text-slate-900 focus:border-emerald-600'
                }`}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Status Filter:</span>
              {(['ALL', 'Paid', 'Partial', 'Unpaid'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  type="button"
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                    statusFilter === s
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                      : isDarkMode
                      ? 'bg-[#0f2119] border-emerald-900/30 text-slate-400 hover:text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Ledger Table */}
          <div
            className={`rounded-2xl border overflow-hidden ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`font-semibold uppercase tracking-wider text-[11px] ${
                  isDarkMode
                    ? 'bg-[#0f241a] text-emerald-300/80 border-b border-emerald-900/30'
                    : 'bg-slate-100 text-slate-700 border-b border-slate-200'
                }`}
              >
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Department / Sem</th>
                  <th className="py-3 px-4 text-right">Gross Fee</th>
                  <th className="py-3 px-4 text-right">Scholarship</th>
                  <th className="py-3 px-4 text-right">Paid to Date</th>
                  <th className="py-3 px-4 text-right">Outstanding Dues</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/20">
                {filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                  >
                    <td className="py-3 px-4 font-semibold">
                      <div>{inv.studentName}</div>
                      <span className="font-mono text-[10px] text-slate-400">{inv.rollNumber}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      <div>{inv.department}</div>
                      <span className="text-[10px] text-slate-400">Sem {inv.semester}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono">
                      ₹{(inv.grossAmount ?? inv.grossFee ?? 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-emerald-400">
                      {(inv.scholarshipDeduction ?? inv.scholarshipDiscount ?? 0) > 0
                        ? `-₹${(inv.scholarshipDeduction ?? inv.scholarshipDiscount ?? 0).toLocaleString('en-IN')}`
                        : '₹0'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      ₹{inv.paidAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                      ₹{(inv.outstandingBalance ?? inv.balanceAmount ?? 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : inv.status === 'Partial'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {(inv.outstandingBalance ?? inv.balanceAmount ?? 0) > 0 ? (
                        <button
                          onClick={() => handleOpenCollect(inv)}
                          type="button"
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all"
                        >
                          Collect Cash
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-400">Clear</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 3: FEE STRUCTURES CONFIGURATION
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'structures' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Configured University Fee Structures</h3>
              <p className="text-xs text-slate-400">
                Departmental syllabus heads, laboratory allocations, and statutory hostel fees.
              </p>
            </div>
            <button
              onClick={() => setIsStructureModalOpen(true)}
              type="button"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Fee Structure</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {structures.map((st) => {
              const total =
                (st.tuitionFee ?? 0) +
                (st.examinationFee ?? 0) +
                (st.libraryFee ?? 0) +
                (st.laboratoryFee ?? 0) +
                (st.hostelFee ?? 0) +
                (st.transportFee ?? 0) +
                (st.developmentFee ?? 0) +
                (st.sportsFee ?? 0);

              return (
                <div
                  key={st.id}
                  className={`p-5 rounded-2xl border space-y-4 ${
                    isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between border-b border-emerald-900/20 pb-3">
                    <div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {st.academicYear} • Sem {st.semester}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1">{st.course}</h4>
                      <p className="text-xs text-slate-400">{st.department}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Total Semester Fee</div>
                      <div className="text-base font-black font-mono text-emerald-400">
                        ₹{total.toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between p-2 rounded-lg bg-emerald-950/20">
                      <span className="text-slate-400">Tuition:</span>
                      <span className="font-mono text-white">₹{(st.tuitionFee ?? 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded-lg bg-emerald-950/20">
                      <span className="text-slate-400">Examination:</span>
                      <span className="font-mono text-white">₹{(st.examinationFee ?? 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded-lg bg-emerald-950/20">
                      <span className="text-slate-400">Laboratory:</span>
                      <span className="font-mono text-white">₹{(st.laboratoryFee ?? 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between p-2 rounded-lg bg-emerald-950/20">
                      <span className="text-slate-400">Library:</span>
                      <span className="font-mono text-white">₹{(st.libraryFee ?? 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-emerald-900/20">
                    <span>Category: {st.studentCategory}</span>
                    <span className="text-emerald-400 font-semibold">Status: Active Structure</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 4: REFUNDS REVIEW DESK
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'refunds' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Student Refund Petitions</h3>
            <p className="text-xs text-slate-400">
              Audit student reimbursement claims, verify duplicate deductions, and credit bank
              refunds.
            </p>
          </div>

          <div
            className={`rounded-2xl border overflow-hidden ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`font-semibold uppercase tracking-wider text-[11px] ${
                  isDarkMode
                    ? 'bg-[#0f241a] text-emerald-300/80 border-b border-emerald-900/30'
                    : 'bg-slate-100 text-slate-700 border-b border-slate-200'
                }`}
              >
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Amount Claimed</th>
                  <th className="py-3 px-4">Reason / Notes</th>
                  <th className="py-3 px-4">Bank Details</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/20">
                {refunds.map((ref) => (
                  <tr
                    key={ref.id}
                    className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                  >
                    <td className="py-3 px-4 font-semibold">
                      <div>{ref.studentName}</div>
                      <span className="font-mono text-[10px] text-slate-400">{ref.rollNumber}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-amber-400">
                      ₹{ref.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 max-w-xs">{ref.reason}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                      <div>A/C: {ref.bankAccountNumber}</div>
                      <div className="text-[10px] text-slate-500">IFSC: {ref.bankIfsc}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ref.status === 'Approved' || ref.status === 'Credited'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : ref.status === 'Pending'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      {ref.status === 'Pending' ? (
                        <>
                          <button
                            onClick={() => handleReviewRefund(ref.id, 'Approved')}
                            type="button"
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReviewRefund(ref.id, 'Rejected')}
                            type="button"
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 5: SCHOLARSHIP APPLICATIONS DESK
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'scholarships' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Student Scholarship Applications</h3>
            <p className="text-xs text-slate-400">
              Grant merit, need-based, or sports concessions that instantly credit to the student's
              fee invoice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scholarshipApps.map((app) => (
              <div
                key={app.id}
                className={`p-5 rounded-2xl border space-y-3 ${
                  isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between border-b border-emerald-900/20 pb-3">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {app.scholarshipName}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1.5">{app.studentName}</h4>
                    <span className="font-mono text-xs text-emerald-400">{app.rollNumber}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      app.status === 'Approved'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : app.status === 'Pending'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-rose-500/20 text-rose-300'
                    }`}
                  >
                    {app.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400 block">Student CGPA:</span>
                    <span className="font-bold text-white font-mono">{app.academicGpa}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Family Annual Income:</span>
                    <span className="font-bold text-white font-mono">
                      ₹{(app.familyAnnualIncome ?? app.annualFamilyIncome ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-900/30">
                  {app.applicationStatement}
                </p>

                {app.status === 'Pending' && (
                  <div className="flex items-center gap-2 pt-2 border-t border-emerald-900/30">
                    <button
                      onClick={() => handleReviewScholarship(app.id, 'Approved', 15000)}
                      type="button"
                      className="flex-1 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all"
                    >
                      Award ₹15,000 Waiver
                    </button>
                    <button
                      onClick={() => handleReviewScholarship(app.id, 'Rejected')}
                      type="button"
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/30 transition-all"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 6: AUDIT TRAIL & OFFICIAL RECEIPTS
      ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-base font-bold text-white">Treasury Transactions & Receipt Vault</h3>
            <p className="text-xs text-slate-400">
              Audit real-time cryptographic transaction receipts with SHA256 digital stamps.
            </p>
          </div>

          <div
            className={`rounded-2xl border overflow-hidden ${
              isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead
                className={`font-semibold uppercase tracking-wider text-[11px] ${
                  isDarkMode
                    ? 'bg-[#0f241a] text-emerald-300/80 border-b border-emerald-900/30'
                    : 'bg-slate-100 text-slate-700 border-b border-slate-200'
                }`}
              >
                <tr>
                  <th className="py-3 px-4">Receipt No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Auth Code</th>
                  <th className="py-3 px-4 text-right">Settled Amount</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">View Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/20">
                {transactions.map((tx) => (
                  <tr
                    key={tx.id}
                    className={isDarkMode ? 'hover:bg-emerald-950/20 text-slate-200' : 'hover:bg-slate-50 text-slate-800'}
                  >
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                      {tx.receiptNumber}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      <div>{tx.studentName}</div>
                      <span className="font-mono text-[10px] text-slate-400">{tx.rollNumber}</span>
                    </td>
                    <td className="py-3 px-4 uppercase font-semibold text-slate-300">
                      {tx.paymentMethod}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {tx.authorizationCode}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      ₹{tx.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {tx.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setActiveReceiptModalTx(tx)}
                        type="button"
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all flex items-center gap-1.5 ml-auto"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 1: OFFLINE CASH DESK COLLECTION
      ══════════════════════════════════════════════════════════════════════ */}
      {isCollectModalOpen && selectedInvoiceForCollect && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              isDarkMode
                ? 'bg-[#0b1712] border-emerald-900/40 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDarkMode ? 'bg-[#0f2119] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="text-sm font-bold text-white">Record Offline Bursar Collection</h3>
              <button
                onClick={() => setIsCollectModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordOfflinePayment} className="p-6 space-y-4 text-xs">
              <div
                className={`p-3 rounded-xl border ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="font-bold text-white">{selectedInvoiceForCollect.studentName}</div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Roll: {selectedInvoiceForCollect.rollNumber} • Outstanding:{' '}
                  <strong className="text-amber-400">
                    ₹{(selectedInvoiceForCollect.outstandingBalance ?? selectedInvoiceForCollect.balanceAmount ?? 0).toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Amount to Collect (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={selectedInvoiceForCollect.outstandingBalance}
                  value={collectAmount}
                  onChange={(e) => setCollectAmount(Number(e.target.value))}
                  className={`w-full px-3 py-2 rounded-xl border font-mono text-sm ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Collection Channel</label>
                <select
                  value={collectMethod}
                  onChange={(e) => setCollectMethod(e.target.value as any)}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  <option value="cash">Hard Cash (Physical Counter)</option>
                  <option value="cheque">Banker Cheque</option>
                  <option value="dd">Demand Draft (DD)</option>
                  <option value="pos">Campus POS Card Swipe</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Bursar Remarks & Reference</label>
                <input
                  type="text"
                  value={collectRemarks}
                  onChange={(e) => setCollectRemarks(e.target.value)}
                  placeholder="e.g. DD No 84210 SBI Hyderabad"
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsCollectModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Confirm Collection & Issue Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 2: CONFIGURE FEE STRUCTURE
      ══════════════════════════════════════════════════════════════════════ */}
      {isStructureModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className={`w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden ${
              isDarkMode
                ? 'bg-[#0b1712] border-emerald-900/40 text-slate-200'
                : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div
              className={`flex items-center justify-between px-6 py-4 border-b ${
                isDarkMode ? 'bg-[#0f2119] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="text-sm font-bold text-white">Create University Fee Structure</h3>
              <button
                onClick={() => setIsStructureModalOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStructure} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Department</label>
                  <select
                    value={newStructureForm.department}
                    onChange={(e) =>
                      setNewStructureForm({ ...newStructureForm, department: e.target.value })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="Computer Science and Engineering">CSE</option>
                    <option value="Electronics & Communication Engineering">ECE</option>
                    <option value="Mechanical Engineering">MECH</option>
                    <option value="Civil Engineering">CIVIL</option>
                    <option value="School of Management (MBA)">MBA</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Semester</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={newStructureForm.semester}
                    onChange={(e) =>
                      setNewStructureForm({ ...newStructureForm, semester: Number(e.target.value) })
                    }
                    className={`w-full px-3 py-2 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Tuition Fee (₹)</label>
                  <input
                    type="number"
                    value={newStructureForm.tuitionFee}
                    onChange={(e) =>
                      setNewStructureForm({ ...newStructureForm, tuitionFee: Number(e.target.value) })
                    }
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Exam Fee (₹)</label>
                  <input
                    type="number"
                    value={newStructureForm.examinationFee}
                    onChange={(e) =>
                      setNewStructureForm({
                        ...newStructureForm,
                        examinationFee: Number(e.target.value),
                      })
                    }
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Laboratory Fee (₹)</label>
                  <input
                    type="number"
                    value={newStructureForm.laboratoryFee}
                    onChange={(e) =>
                      setNewStructureForm({
                        ...newStructureForm,
                        laboratoryFee: Number(e.target.value),
                      })
                    }
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Library Fee (₹)</label>
                  <input
                    type="number"
                    value={newStructureForm.libraryFee}
                    onChange={(e) =>
                      setNewStructureForm({ ...newStructureForm, libraryFee: Number(e.target.value) })
                    }
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsStructureModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Save & Publish Structure
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          MODAL 3: OFFICIAL PRINTABLE RECEIPT VIEWER
      ══════════════════════════════════════════════════════════════════════ */}
      <ReceiptViewerModal
        isOpen={Boolean(activeReceiptModalTx)}
        onClose={() => setActiveReceiptModalTx(null)}
        transaction={activeReceiptModalTx}
      />
    </div>
  );
}
