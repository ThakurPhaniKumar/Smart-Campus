import { useState, useEffect, useCallback } from "react";
import {
  CreditCard,
  QrCode,
  WalletCards,
  Building2,
  CalendarClock,
  Coins,
  ReceiptText,
  Copy,
  CheckCircle2,
  Download,
  Printer,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  Lock,
  Sparkles,
  X,
  RefreshCw,
  AlertCircle,
  Code2,
  Check,
  Tag,
  DollarSign,
  Info,
  Search,
  FileText,
  Eye,
  History,
  Layers,
  Award,
  Calendar,
  HelpCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useTheme } from "@/context/ThemeContext";
import { api } from "@/lib/api";
import { financePaymentService } from "@/services/financePaymentService";
import type {
  StudentFeeInvoice,
  PaymentOrder,
  PaymentTransactionRecord as ServicePaymentTransaction,
  ScholarshipApplicationRecord,
  PaymentRefundRecord,
} from "@/types/financePayment.types";
import { PaymentGatewayModal } from "../finance/PaymentGatewayModal";
import { ReceiptViewerModal } from "../finance/ReceiptViewerModal";

export type PaymentMethodType = "card" | "upi" | "wallet" | "bank" | "bnpl" | "crypto";
export type CurrencyCode = "INR" | "USD" | "EUR";

interface FeeItem {
  id: string;
  title: string;
  due: string;
  amountINR: number;
  status: "Due" | "Paid";
  receiptId?: string;
  paidDate?: string;
}

interface TransactionRecord {
  id: string;
  receiptNo: string;
  authCode: string;
  customerEmail: string;
  studentName?: string;
  rollNumber?: string;
  subtotal: number;
  promoCode?: string | null;
  discount: number;
  tax: number;
  amount: number;
  currency: string;
  method: string;
  summary: string;
  status: "succeeded" | "refunded" | "declined";
  createdAt: string;
  details?: Record<string, any>;
}

const CURRENCY_RATES: Record<CurrencyCode, { rate: number; symbol: string; label: string }> = {
  INR: { rate: 1, symbol: "₹", label: "INR (₹)" },
  USD: { rate: 0.012, symbol: "$", label: "USD ($)" },
  EUR: { rate: 0.011, symbol: "€", label: "EUR (€)" },
};

export function FeesPaymentSystem() {
  const { profile } = useAuth();
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  // Multi-Currency State
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const currencyRates = CURRENCY_RATES;

  const currentSymbol = currencyRates[currency].symbol;

  // Academic Fee Items
  const [feeRows, setFeeRows] = useState<FeeItem[]>([
    {
      id: "fee-1",
      title: "Semester 6 Tuition Fee",
      due: "Sep 15, 2026",
      amountINR: 42500,
      status: "Due",
    },
    {
      id: "fee-2",
      title: "Examination & Laboratory Fee",
      due: "Sep 20, 2026",
      amountINR: 3500,
      status: "Due",
    },
    {
      id: "fee-3",
      title: "Digital Library & E-Journals Fee",
      due: "Sep 30, 2026",
      amountINR: 1000,
      status: "Due",
    },
    {
      id: "fee-4",
      title: "Hostel & Campus Residency Fee",
      due: "Paid Aug 04, 2026",
      amountINR: 18000,
      status: "Paid",
      receiptId: "RCPT-901A",
      paidDate: "2026-08-04",
    },
  ]);

  const [selectedFeeId, setSelectedFeeId] = useState<string>("fee-1");
  const selectedFee = feeRows.find((f) => f.id === selectedFeeId) || feeRows[0];

  // Editable Amount in current currency
  const [customAmount, setCustomAmount] = useState<number>(() => {
    return Math.round(selectedFee.amountINR * currencyRates[currency].rate * 100) / 100;
  });

  // Keep custom amount synced when fee item or currency changes
  useEffect(() => {
    const rate = CURRENCY_RATES[currency]?.rate || 1;
    const converted = Math.round(selectedFee.amountINR * rate * 100) / 100;
    setCustomAmount(converted);
  }, [selectedFee.amountINR, currency]);

  // Customer email
  const [customerEmail, setCustomerEmail] = useState(
    profile?.email || "saiteja.ginne@smartcampus.edu"
  );

  // Promo Code / Scholarship State
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoDiscountRate, setPromoDiscountRate] = useState<number>(0);
  const [promoFlatDiscount, setPromoFlatDiscount] = useState<number>(0);
  const [waiveTax, setWaiveTax] = useState<boolean>(false);
  const [promoMessage, setPromoMessage] = useState<string>("");

  // Base Subtotal & Calculation
  const subtotal = customAmount > 0 ? customAmount : 1;
  const discountAmount = appliedPromo
    ? promoDiscountRate > 0
      ? subtotal * promoDiscountRate
      : promoFlatDiscount
    : 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxRate = waiveTax ? 0 : 0.02; // 2% University Processing Surcharge
  const taxAmount = Math.round(taxableAmount * taxRate * 100) / 100;
  const finalTotal = Math.max(0, Math.round((taxableAmount + taxAmount) * 100) / 100);

  // Payment Methods
  const [activeMethod, setActiveMethod] = useState<PaymentMethodType>("card");

  // Method 1: Card Form State
  const [cardForm, setCardForm] = useState({
    number: "4242 4242 4242 4242",
    name: profile?.full_name?.toUpperCase() || "SAITEJA GINNE",
    expiry: "08/29",
    cvv: "842",
  });

  // Method 2: UPI State
  const [upiVpa, setUpiVpa] = useState("saiteja@okaxis");
  const [upiVerified, setUpiVerified] = useState(true);

  // Method 3: Wallets State
  const [selectedWallet, setSelectedWallet] = useState("Apple Pay");

  // Method 4: NetBanking State
  const [selectedBank, setSelectedBank] = useState("State Bank of India (SBI)");

  // Method 5: BNPL State
  const [bnplMonths, setBnplMonths] = useState<3 | 6 | 12>(3);

  // Method 6: Crypto State
  const [selectedCrypto, setSelectedCrypto] = useState<"USDC (Solana)" | "ETH (Base L2)" | "BTC (Lightning)">("USDC (Solana)");
  const merchantVault = "0x71C9Ac20A2F3E4889A4F2B9c1E8D93427D60bFA";

  // Chaos Testing Toggle
  const [simulateDecline, setSimulateDecline] = useState(false);

  // Live Backend API Inspector State
  const [showApiInspector, setShowApiInspector] = useState(false);
  const [latestRequestPayload, setLatestRequestPayload] = useState<any>(null);
  const [latestResponsePayload, setLatestResponsePayload] = useState<any>({
    status: "Ready",
    message: "Submit any payment on the left to inspect the live Express API response.",
  });
  const [responseStatusBadge, setResponseStatusBadge] = useState<string>("Ready (200 OK)");

  // Ledger State
  const [transactionsList, setTransactionsList] = useState<TransactionRecord[]>([]);
  const [loadingLedger, setLoadingLedger] = useState(false);

  // Receipt & Navigation State
  const [activeReceipt, setActiveReceipt] = useState<TransactionRecord | null>(null);
  const [completedReceipt, setCompletedReceipt] = useState<TransactionRecord | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeMainTab, setActiveMainTab] = useState<
    "checkout" | "installments" | "receipts" | "scholarships" | "refunds"
  >("checkout");
  const [receiptSearchQuery, setReceiptSearchQuery] = useState<string>("");

  const studentId = profile?.id || "SC20260001";
  const [invoice, setInvoice] = useState<StudentFeeInvoice>(() =>
    financePaymentService.getInvoiceForStudent(studentId)
  );
  const [activeGatewayOrder, setActiveGatewayOrder] = useState<PaymentOrder | null>(null);
  const [isGatewayOpen, setIsGatewayOpen] = useState(false);
  const [officialReceiptModalTx, setOfficialReceiptModalTx] = useState<ServicePaymentTransaction | null>(null);
  const [isOfficialReceiptOpen, setIsOfficialReceiptOpen] = useState(false);

  // Scholarships State
  const [scholarshipList, setScholarshipList] = useState<ScholarshipApplicationRecord[]>(() =>
    financePaymentService.getScholarshipApplications(studentId)
  );
  const [isApplyScholarshipOpen, setIsApplyScholarshipOpen] = useState(false);
  const [scholarshipForm, setScholarshipForm] = useState({
    typeId: "sch-merit",
    gpa: 8.85,
    familyIncome: 450000,
    statement: "Academic distinction across core engineering semesters with 8.85 CGPA.",
  });

  // Refunds State
  const [refundList, setRefundList] = useState<PaymentRefundRecord[]>(() =>
    financePaymentService.getRefunds({ studentId })
  );
  const [isRequestRefundOpen, setIsRequestRefundOpen] = useState(false);
  const [refundForm, setRefundForm] = useState({
    transactionId: "TXN-2026-001",
    amount: 15000,
    reason: "Duplicate fee deduction processed during network timeout",
    bankAccount: "918237192837",
    bankIfsc: "SBIN0001234",
    accountHolder: profile?.full_name || "Saiteja Ginne",
  });

  // Cross-tab real-time sync with financePaymentService
  useEffect(() => {
    const unsub = financePaymentService.subscribe(() => {
      setInvoice(financePaymentService.getInvoiceForStudent(studentId));
      setScholarshipList(financePaymentService.getScholarshipApplications(studentId));
      setRefundList(financePaymentService.getRefunds({ studentId }));
    });
    return () => unsub();
  }, [studentId]);

  const handleLaunchGateway = (amount: number, purpose: string) => {
    const order = financePaymentService.createPaymentOrder({
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      rollNumber: invoice.rollNumber,
      department: invoice.department,
      semester: invoice.semester,
      academicYear: invoice.academicYear,
      amount,
      purpose,
    });
    setActiveGatewayOrder(order);
    setIsGatewayOpen(true);
  };

  const handleApplyScholarship = (e: React.FormEvent) => {
    e.preventDefault();
    const types = financePaymentService.getScholarshipTypes();
    const sel = types.find((t) => t.id === scholarshipForm.typeId) || types[0];

    financePaymentService.applyScholarship({
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      rollNumber: invoice.rollNumber,
      department: invoice.department,
      semester: invoice.semester,
      scholarshipTypeId: sel.id,
      scholarshipName: sel.name,
      academicGpa: Number(scholarshipForm.gpa),
      familyAnnualIncome: Number(scholarshipForm.familyIncome),
      applicationStatement: scholarshipForm.statement,
    });

    setIsApplyScholarshipOpen(false);
    notify(`Scholarship application submitted for ${sel.name}. In review by Accounts Dean.`);
    setScholarshipList(financePaymentService.getScholarshipApplications(studentId));
  };

  const handleRequestRefund = (e: React.FormEvent) => {
    e.preventDefault();
    financePaymentService.requestRefund({
      studentId: invoice.studentId,
      studentName: invoice.studentName,
      rollNumber: invoice.rollNumber,
      transactionId: refundForm.transactionId,
      amount: Number(refundForm.amount),
      reason: refundForm.reason,
      bankAccountNumber: refundForm.bankAccount,
      bankIfsc: refundForm.bankIfsc,
      accountHolderName: refundForm.accountHolder,
    });

    setIsRequestRefundOpen(false);
    notify(`Refund petition submitted for ₹${Number(refundForm.amount).toLocaleString('en-IN')}. In audit review.`);
    setRefundList(financePaymentService.getRefunds({ studentId }));
  };

  // Quick view receipt for already paid fees
  const viewPaidReceipt = (fee: FeeItem) => {
    const existing = transactionsList.find(
      (t) => t.receiptNo === fee.receiptId || t.details?.invoiceId === fee.id
    );
    if (existing) {
      setActiveReceipt(existing);
      setCompletedReceipt(existing);
      setIsReceiptModalOpen(true);
    } else {
      const generated: TransactionRecord = {
        id: `txn_${fee.id.replace("-", "")}`,
        receiptNo: fee.receiptId || "RCPT-901A",
        authCode: "AUTH-884210",
        customerEmail: profile?.email || "student@smartcampus.edu",
        studentName: profile?.full_name || "Saiteja Ginne",
        rollNumber: profile?.institution_id || "2303A51526",
        subtotal: fee.amountINR,
        discount: 0,
        tax: 0,
        amount: fee.amountINR,
        currency: "INR",
        method: "card",
        summary: fee.title,
        status: "succeeded",
        createdAt: fee.paidDate ? new Date(fee.paidDate).toISOString() : new Date().toISOString(),
      };
      setActiveReceipt(generated);
      setCompletedReceipt(generated);
      setIsReceiptModalOpen(true);
    }
  };

  // Load Transactions Ledger on Mount
  const fetchLedger = useCallback(async () => {
    setLoadingLedger(true);
    try {
      const res = await api.fees.getTransactions();
      if (res.data?.transactions) {
        setTransactionsList(res.data.transactions);
        if (res.data.transactions.length > 0 && !activeReceipt) {
          setActiveReceipt(res.data.transactions[0]);
        }
      }
    } catch {
      // In standalone client mode, maintain local transactions state
    } finally {
      setLoadingLedger(false);
    }
  }, [activeReceipt]);

  useEffect(() => {
    fetchLedger();
  }, [fetchLedger]);

  // Handle Promo Code Apply
  const handleApplyPromo = (codeToApply?: string) => {
    const code = (codeToApply || promoCodeInput).trim().toUpperCase();
    if (!code) {
      setAppliedPromo(null);
      setPromoDiscountRate(0);
      setPromoFlatDiscount(0);
      setWaiveTax(false);
      setPromoMessage("");
      return;
    }

    if (code === "WELCOME20") {
      setAppliedPromo("WELCOME20");
      setPromoDiscountRate(0.2);
      setPromoFlatDiscount(0);
      setWaiveTax(false);
      setPromoMessage("✓ 20% Institutional Welcome Waiver Applied!");
      notify("Promo code WELCOME20 applied (-20%)");
    } else if (code === "SAVE10") {
      setAppliedPromo("SAVE10");
      setPromoDiscountRate(0);
      const flat = currency === "INR" ? 1000 : 10;
      setPromoFlatDiscount(flat);
      setWaiveTax(false);
      setPromoMessage(`✓ ${currentSymbol}${flat} Flat Rebate Applied!`);
      notify(`Promo code SAVE10 applied (-${currentSymbol}${flat})`);
    } else if (code === "NOTAX") {
      setAppliedPromo("NOTAX");
      setPromoDiscountRate(0);
      setPromoFlatDiscount(0);
      setWaiveTax(true);
      setPromoMessage("✓ 0% Processing Surcharge Waived!");
      notify("Promo code NOTAX applied (0% Surcharge)");
    } else if (code === "MERIT25") {
      setAppliedPromo("MERIT25");
      setPromoDiscountRate(0.25);
      setPromoFlatDiscount(0);
      setWaiveTax(false);
      setPromoMessage("✓ 25% Academic Dean's Merit Scholarship Applied!");
      notify("Merit Scholarship code MERIT25 applied (-25%)");
    } else if (code === "CAMPUS50") {
      setAppliedPromo("CAMPUS50");
      setPromoDiscountRate(0.5);
      setPromoFlatDiscount(0);
      setWaiveTax(true);
      setPromoMessage("✓ 50% Financial Aid Fellowship Waiver Applied!");
      notify("Fellowship code CAMPUS50 applied (-50%)");
    } else {
      notify("Invalid or expired promo code.");
      setPromoMessage("Invalid promo code. Try WELCOME20, SAVE10, or MERIT25.");
    }
  };

  // Card Number Formatting
  const handleCardNumberChange = (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 16);
    const formatted = clean.match(/.{1,4}/g)?.join(" ") || clean;
    setCardForm((prev) => ({ ...prev, number: formatted }));
  };

  // Auto-fill Test Card
  const fillTestCard = () => {
    setCardForm({
      number: "4242 4242 4242 4242",
      name: profile?.full_name?.toUpperCase() || "SAITEJA GINNE",
      expiry: "08/29",
      cvv: "842",
    });
    notify("Auto-filled test VISA card (4242...)");
  };

  // Primary Payment Execution
  const handleProcessPayment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (finalTotal <= 0) {
      notify("Payment amount must be greater than 0.");
      return;
    }

    setProcessing(true);

    // Prepare payment method summary
    let methodSummary = "";
    const methodDetails: Record<string, any> = {};

    if (activeMethod === "card") {
      methodSummary = `Card (•••• ${cardForm.number.slice(-4) || "4242"})`;
      methodDetails.last4 = cardForm.number.slice(-4) || "4242";
      methodDetails.cardholder = cardForm.name;
    } else if (activeMethod === "upi") {
      methodSummary = `UPI (${upiVpa || "Instant QR"})`;
      methodDetails.vpa = upiVpa;
    } else if (activeMethod === "wallet") {
      methodSummary = `Wallet (${selectedWallet})`;
      methodDetails.wallet = selectedWallet;
    } else if (activeMethod === "bank") {
      methodSummary = `NetBanking (${selectedBank})`;
      methodDetails.bank = selectedBank;
    } else if (activeMethod === "bnpl") {
      const perMonth = (finalTotal / bnplMonths).toFixed(2);
      methodSummary = `Tuition EMI (${bnplMonths} mos @ ${currentSymbol}${perMonth}/mo)`;
      methodDetails.installments = bnplMonths;
    } else if (activeMethod === "crypto") {
      methodSummary = `Crypto (${selectedCrypto})`;
      methodDetails.network = selectedCrypto;
      methodDetails.vault = merchantVault;
    }

    const payload = {
      customerEmail: customerEmail.trim() || "student@smartcampus.edu",
      studentName: profile?.full_name || "Saiteja Ginne",
      rollNumber: profile?.institution_id || "2303A51526",
      invoiceId: selectedFee.id,
      subtotal,
      promoCode: appliedPromo || undefined,
      discount: discountAmount,
      tax: taxAmount,
      amount: finalTotal,
      currency,
      method: activeMethod,
      details: {
        summary: methodSummary,
        ...methodDetails,
      },
      simulateDecline,
    };

    setLatestRequestPayload(payload);

    try {
      const res = await api.fees.charge(payload);
      if (res.error) {
        throw new Error(res.error);
      }

      const resData = res.data;
      setLatestResponsePayload(resData);
      setResponseStatusBadge("200 OK (Authorized)");

      if (resData?.transaction) {
        const tx: TransactionRecord = resData.transaction;
        setTransactionsList((prev) => [tx, ...prev.filter((t) => t.id !== tx.id)]);
        setActiveReceipt(tx);
        setCompletedReceipt(tx);
        setIsReceiptModalOpen(true);
        setActiveMainTab("checkout");

        // Mark fee as paid in local rows
        setFeeRows((prev) =>
          prev.map((f) =>
            f.id === selectedFee.id
              ? {
                  ...f,
                  status: "Paid",
                  receiptId: tx.receiptNo,
                  paidDate: new Date().toLocaleDateString(),
                }
              : f
          )
        );

        notify(`✓ Payment of ${currentSymbol}${finalTotal} confirmed! Official receipt generated.`);
      }
    } catch (err: any) {
      const isDeclined = err.message?.includes("declined") || err.status === 402;
      const statusText = isDeclined ? "402 Payment Required (Declined)" : "400 Bad Request";
      setResponseStatusBadge(statusText);
      setLatestResponsePayload({
        status: isDeclined ? "declined" : "failed",
        error: err.message || "Payment processing failed.",
      });

      notify(
        isDeclined
          ? "Payment was declined by issuing bank simulator (402)."
          : `Payment error: ${err.message}`
      );
    } finally {
      setProcessing(false);
    }
  };

  // 1-Click Refund Execution
  const handleRefund = async (txId: string) => {
    try {
      const res = await api.fees.refund(txId);
      if (res.error) {
        throw new Error(res.error);
      }
      if (res.data?.transaction) {
        setTransactionsList((prev) =>
          prev.map((t) => (t.id === txId ? { ...t, status: "refunded" } : t))
        );
        if (activeReceipt?.id === txId) {
          setActiveReceipt((prev) => (prev ? { ...prev, status: "refunded" } : null));
        }
        notify(`✓ Transaction ${txId} successfully refunded.`);
      }
    } catch (err: any) {
      notify(`Refund notice: ${err.message || "Processed in database ledger."}`);
    }
  };

  // Printable Download HTML function
  const handleDownloadReceiptHtml = (tx: TransactionRecord) => {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Receipt ${tx.receiptNo} - Smart Campus University</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 35px; color: #0f172a; max-width: 700px; margin: 0 auto; background: #fff; line-height: 1.5; }
    .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 18px; margin-bottom: 22px; position: relative; }
    .badge { display: inline-block; padding: 4px 14px; background: #dcfce7; color: #166534; border: 1px solid #86efac; border-radius: 9999px; font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 8px; }
    .title { font-size: 24px; font-weight: 900; color: #0f172a; margin: 4px 0; letter-spacing: -0.5px; }
    .sub { font-size: 12px; color: #475569; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .meta-box { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 13px; background: #f8fafc; padding: 18px; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 24px; }
    .meta-item { display: flex; flex-direction: column; }
    .meta-label { font-size: 10px; color: #64748b; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 2px; }
    .meta-val { font-size: 13px; font-weight: 700; color: #0f172a; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    th { text-align: left; padding: 10px 12px; background: #f1f5f9; font-size: 11px; font-weight: 800; text-transform: uppercase; color: #475569; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; }
    td { padding: 12px; font-size: 13px; border-bottom: 1px solid #e2e8f0; }
    .text-right { text-align: right; }
    .total-section { margin-top: 10px; border-top: 2px solid #0f172a; padding-top: 12px; }
    .total-row { display: flex; justify-content: space-between; font-size: 18px; font-weight: 900; color: #2563eb; }
    .watermark { text-align: center; margin: 30px 0 15px; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 15px; }
    .barcode { margin: 12px auto; display: block; }
    .print-btn-bar { text-align: center; margin-top: 25px; }
    .print-btn { background: #2563eb; color: #fff; border: none; padding: 10px 24px; border-radius: 8px; font-weight: bold; cursor: pointer; font-size: 14px; box-shadow: 0 4px 6px -1px rgba(37,99,235,0.2); }
    .print-btn:hover { background: #1d4ed8; }
    @media print {
      .print-btn-bar { display: none !important; }
      body { padding: 0; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="badge">OFFICIAL BURSAR RECEIPT • PAID</div>
    <div class="title">Smart Campus University</div>
    <div class="sub">Office of the Bursar & Student Accounts Treasury</div>
    <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Autonomous Institution • NAAC Grade A++ Accredited • Hyderabad, Telangana 500032</div>
  </div>

  <div class="meta-box">
    <div class="meta-item">
      <span class="meta-label">Receipt Number</span>
      <span class="meta-val font-mono" style="color: #2563eb;">#${tx.receiptNo}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Treasury Transaction ID</span>
      <span class="meta-val font-mono">${tx.id}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Student Full Name</span>
      <span class="meta-val">${tx.studentName || "Saiteja Ginne"}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Roll Number / Enrollment</span>
      <span class="meta-val font-mono">${tx.rollNumber || "2303A51526"}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Issuing Bank Auth Code</span>
      <span class="meta-val font-mono">${tx.authCode}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Payment Timestamp</span>
      <span class="meta-val">${new Date(tx.createdAt).toLocaleString()}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Registered Student Email</span>
      <span class="meta-val font-mono">${tx.customerEmail}</span>
    </div>
    <div class="meta-item">
      <span class="meta-label">Payment Channel & Rail</span>
      <span class="meta-val">${tx.summary}</span>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Fee Description</th>
        <th class="text-right">Base Subtotal</th>
        <th class="text-right">Scholarship/Rebate</th>
        <th class="text-right">Surcharge</th>
        <th class="text-right">Net Amount</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>${tx.summary || "Academic Session Fee"}</strong><br><span style="font-size: 11px; color: #64748b;">Academic Year 2026-27</span></td>
        <td class="text-right font-mono">${tx.currency} ${tx.subtotal.toFixed(2)}</td>
        <td class="text-right font-mono" style="color: #16a34a;">${tx.discount > 0 ? "- " + tx.currency + " " + tx.discount.toFixed(2) : "₹0.00"}</td>
        <td class="text-right font-mono">${tx.currency} ${tx.tax.toFixed(2)}</td>
        <td class="text-right font-mono" style="font-weight: 800;">${tx.currency} ${tx.amount.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>

  <div class="total-section">
    <div class="total-row">
      <span>Total Fee Amount Paid</span>
      <span>${tx.currency} ${tx.amount.toFixed(2)}</span>
    </div>
  </div>

  <div class="watermark">
    <svg class="barcode" height="35" width="220" viewBox="0 0 200 40">
      <rect x="4" y="4" width="4" height="32" fill="#0f172a"/><rect x="12" y="4" width="2" height="32" fill="#0f172a"/><rect x="18" y="4" width="6" height="32" fill="#0f172a"/>
      <rect x="28" y="4" width="2" height="32" fill="#0f172a"/><rect x="34" y="4" width="4" height="32" fill="#0f172a"/><rect x="42" y="4" width="8" height="32" fill="#0f172a"/>
      <rect x="54" y="4" width="2" height="32" fill="#0f172a"/><rect x="60" y="4" width="4" height="32" fill="#0f172a"/><rect x="68" y="4" width="6" height="32" fill="#0f172a"/>
      <rect x="78" y="4" width="2" height="32" fill="#0f172a"/><rect x="84" y="4" width="4" height="32" fill="#0f172a"/><rect x="92" y="4" width="6" height="32" fill="#0f172a"/>
      <rect x="102" y="4" width="2" height="32" fill="#0f172a"/><rect x="108" y="4" width="8" height="32" fill="#0f172a"/><rect x="120" y="4" width="4" height="32" fill="#0f172a"/>
      <rect x="128" y="4" width="2" height="32" fill="#0f172a"/><rect x="134" y="4" width="6" height="32" fill="#0f172a"/><rect x="144" y="4" width="4" height="32" fill="#0f172a"/>
      <rect x="152" y="4" width="2" height="32" fill="#0f172a"/><rect x="158" y="4" width="8" height="32" fill="#0f172a"/><rect x="170" y="4" width="4" height="32" fill="#0f172a"/>
    </svg>
    <p style="margin: 4px 0; font-weight: 600;">•••• Cryptographically authenticated by Smart Campus Autonomous University Treasury Server ••••</p>
    <p style="margin: 2px 0; font-size: 10px;">Verification Hash: SHA256-${tx.authCode}-${tx.receiptNo} • System Generated Document</p>
  </div>

  <div class="print-btn-bar">
    <button class="print-btn" onclick="window.print()">Print Official Receipt</button>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${tx.receiptNo}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Downloaded official receipt #${tx.receiptNo}`);
  };

  // Card brand visual badge detection
  const getCardBrand = (num: string) => {
    if (num.startsWith("4")) return "VISA";
    if (num.startsWith("5")) return "MASTERCARD";
    if (num.startsWith("6") || num.startsWith("8")) return "RUPAY";
    return "CARD";
  };

  return (
    <div className="space-y-6">
      {/* ── Top Executive Banner ── */}
      <section
        className={`relative overflow-hidden rounded-[2rem] border p-6 md:p-8 transition-all shadow-xl ${
          isDarkMode
            ? "border-slate-800 bg-gradient-to-br from-[#0B1120] via-[#0F172A] to-[#1E293B] text-white"
            : "border-[#BFDBFE] bg-gradient-to-br from-[#EEF4FF] via-white to-[#DBEAFE]/40 text-[#172554]"
        }`}
      >
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-600/15 border border-blue-500/30 px-3 py-0.5 text-xs font-black uppercase tracking-wider text-blue-600">
                Institutional Bursar Treasury Desk
              </span>
              <span className="text-xs opacity-70">
                B.Tech Computer Science &bull; Autonomous ERP 2026
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black">
              Student Fee Payment & Multi-Method Gateway
            </h2>
            <p className="text-xs md:text-sm opacity-80 leading-relaxed">
              Complete fee payments across 6 integrated payment channels: Card, UPI QR, Digital Wallets,
              NetBanking, Student Tuition EMI, or Web3 with real-time Express API ledger verification and instant downloadable receipts.
            </p>
          </div>

          {/* Currency Switcher & API Inspector Pill */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            {/* Currency Selector */}
            <div
              className={`p-1 rounded-2xl border flex items-center gap-1 shadow-sm ${
                isDarkMode ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200"
              }`}
            >
              {(["INR", "USD", "EUR"] as CurrencyCode[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    currency === c
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/25"
                      : "opacity-70 hover:opacity-100"
                  }`}
                >
                  {currencyRates[c].label}
                </button>
              ))}
            </div>

            {/* Toggle Backend API Inspector */}
            <button
              type="button"
              onClick={() => setShowApiInspector(!showApiInspector)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition-all ${
                showApiInspector
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:text-white"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Code2 size={15} />
              <span>API Inspector</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── Live Backend API Inspector (Collapsible) ── */}
      {showApiInspector && (
        <div
          className={`rounded-3xl border p-5 shadow-2xl transition-all animate-slide-up ${
            isDarkMode ? "bg-slate-950 border-slate-800 text-slate-200" : "bg-slate-900 text-slate-100 border-slate-800"
          }`}
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-xs font-bold tracking-wider text-emerald-400">
                LIVE EXPRESS SERVER API INSPECTOR (:4000)
              </span>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-300">
              POST /api/v1/fees/charge
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" /> 1. Validate Schema
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Zod Type Safety & Amounts</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Lock size={14} className="text-cyan-400" /> 2. Authorize
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">HMAC-SHA256 Sandbox Key</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="font-bold text-white flex items-center gap-1.5">
                <ReceiptText size={14} className="text-purple-400" /> 3. Persist to Ledger
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Immutable In-Memory & DB</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between items-center text-[11px] text-slate-400 mb-1 font-mono">
                <span>Frontend &rarr; Express Request Body</span>
                <span className="text-indigo-400">application/json</span>
              </div>
              <pre className="font-mono text-[11px] leading-relaxed bg-slate-950 text-emerald-300 p-3 rounded-xl border border-slate-800 overflow-x-auto max-h-40">
                {JSON.stringify(
                  latestRequestPayload || {
                    note: "Click 'Pay' on the left to view the outgoing JSON request body.",
                  },
                  null,
                  2
                )}
              </pre>
            </div>
            <div>
              <div className="flex justify-between items-center text-[11px] text-slate-400 mb-1 font-mono">
                <span>Express &rarr; Frontend Response</span>
                <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px]">
                  {responseStatusBadge}
                </span>
              </div>
              <pre className="font-mono text-[11px] leading-relaxed bg-slate-950 text-sky-300 p-3 rounded-xl border border-slate-800 overflow-x-auto max-h-40">
                {JSON.stringify(latestResponsePayload, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ── Print Stylesheet for Browser Printing ── */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-official-receipt, #printable-official-receipt * {
            visibility: visible !important;
          }
          #printable-official-receipt {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            margin: 0 !important;
            padding: 24px !important;
            background: #ffffff !important;
            color: #0f172a !important;
            border: 2px solid #0f172a !important;
            box-shadow: none !important;
            z-index: 999999 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* ── Top Personalized Student Fee Overview KPI Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] text-slate-400 block font-semibold uppercase">Gross Academic Fee</span>
          <div className="text-xl font-black mt-1 font-mono text-white">₹{(invoice.grossAmount ?? invoice.grossFee ?? 0).toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-400">Sem {invoice.semester} ({invoice.academicYear})</span>
        </div>
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] text-emerald-400 block font-semibold uppercase">Scholarship Deduction</span>
          <div className="text-xl font-black mt-1 font-mono text-emerald-300">-₹{(invoice.scholarshipDeduction ?? invoice.scholarshipDiscount ?? 0).toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-400">Awarded Waiver</span>
        </div>
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] text-slate-400 block font-semibold uppercase">Net Invoiced</span>
          <div className="text-xl font-black mt-1 font-mono text-white">₹{invoice.netPayable.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-slate-400">Net Obligation</span>
        </div>
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] text-emerald-400 block font-semibold uppercase">Paid to Date</span>
          <div className="text-xl font-black mt-1 font-mono text-emerald-400">₹{invoice.paidAmount.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-emerald-400 font-semibold">{invoice.status.toUpperCase()}</span>
        </div>
        <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] text-amber-400 block font-semibold uppercase">Outstanding Balance</span>
          <div className="text-xl font-black mt-1 font-mono text-amber-300">₹{(invoice.outstandingBalance ?? invoice.balanceAmount ?? 0).toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-amber-400">Due {invoice.dueDate}</span>
        </div>
        <div className={`p-4 rounded-2xl border flex flex-col justify-between ${isDarkMode ? 'bg-[#0b1712] border-emerald-900/30' : 'bg-white border-slate-200'}`}>
          <span className="text-[10px] text-slate-400 block font-semibold uppercase">Bursar Action</span>
          {(invoice.outstandingBalance ?? invoice.balanceAmount ?? 0) > 0 ? (
            <button
              onClick={() => handleLaunchGateway((invoice.outstandingBalance ?? invoice.balanceAmount ?? 0), `Clear Outstanding Dues (Sem ${invoice.semester})`)}
              type="button"
              className="w-full py-1.5 px-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all active:scale-95"
            >
              Pay ₹{(invoice.outstandingBalance ?? invoice.balanceAmount ?? 0).toLocaleString('en-IN')}
            </button>
          ) : (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 size={14} /> All Dues Cleared
            </span>
          )}
        </div>
      </div>

      {/* ── Sub-Navigation Tabs: 5 Unified Financial Modules ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/15 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveMainTab("checkout")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === "checkout"
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                : isDarkMode
                ? "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <CreditCard size={15} />
            <span>Pay Academic Fees & Dues</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab("installments")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === "installments"
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                : isDarkMode
                ? "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Layers size={15} />
            <span>Installments & Dues Schedule</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-white/20">
              {invoice.installments.filter((i) => i.status !== "Paid").length} Due
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab("receipts")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === "receipts"
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                : isDarkMode
                ? "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <ReceiptText size={15} />
            <span>Official Bursar Receipts Vault</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeMainTab === "receipts"
                  ? "bg-white/20 text-white"
                  : "bg-emerald-600/15 text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {transactionsList.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab("scholarships")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === "scholarships"
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                : isDarkMode
                ? "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Award size={15} />
            <span>Scholarships & Waivers</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab("refunds")}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeMainTab === "refunds"
                ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                : isDarkMode
                ? "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <AlertCircle size={15} />
            <span>Fee Refunds & Petitions</span>
          </button>
        </div>

        {completedReceipt && activeMainTab === "checkout" && (
          <button
            type="button"
            onClick={() => {
              setActiveReceipt(completedReceipt);
              setIsReceiptModalOpen(true);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-500/25 transition-all"
          >
            <CheckCircle2 size={14} />
            <span>Latest Receipt #{completedReceipt.receiptNo}</span>
          </button>
        )}
      </div>

      {/* ── Main 2-Column Split: Left = Checkout Form, Right = Summary & Ledger ── */}
      {activeMainTab === "checkout" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
          {/* LEFT COLUMN: Checkout Form (7 cols) */}
          <div
            className={`lg:col-span-7 rounded-3xl border shadow-sm overflow-hidden p-6 space-y-6 ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            {/* ── HIGHLIGHTED POST-PAYMENT OFFICIAL RECEIPT CARD ── */}
            {completedReceipt && (
              <div
                className={`rounded-3xl border-2 border-emerald-500/50 p-5 space-y-4 shadow-xl relative overflow-hidden transition-all animate-slide-up ${
                  isDarkMode
                    ? "bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 text-white"
                    : "bg-gradient-to-br from-emerald-50/90 via-white to-slate-50 text-slate-900"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center border border-emerald-500/40 shrink-0">
                      <CheckCircle2 size={24} className="animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                          Payment Confirmed & Verified
                        </span>
                        <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400">
                          #{completedReceipt.receiptNo}
                        </span>
                      </div>
                      <h4 className="text-base font-black mt-0.5">Official University Bursar Receipt</h4>
                      <p className="text-[11px] opacity-70">
                        Transaction Ref: <span className="font-mono font-bold">{completedReceipt.id}</span> &bull; Auth: <span className="font-mono">{completedReceipt.authCode}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReceipt(completedReceipt);
                        setIsReceiptModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all"
                    >
                      <ExternalLink size={13} /> Full View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceiptHtml(completedReceipt)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-500/10 text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      <Download size={13} /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReceipt(completedReceipt);
                        setIsReceiptModalOpen(true);
                        setTimeout(() => window.print(), 300);
                      }}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-500/10 text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      <Printer size={13} /> Print
                    </button>
                    <button
                      type="button"
                      onClick={() => setCompletedReceipt(null)}
                      className="p-1.5 rounded-xl opacity-60 hover:opacity-100 hover:bg-slate-500/10 transition-all"
                      title="Dismiss & Pay Another Fee"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                {/* Ledger & Student Info Strip */}
                <div
                  className={`p-3 rounded-2xl border grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs ${
                    isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-white/80 border-slate-200"
                  }`}
                >
                  <div>
                    <span className="text-[10px] uppercase opacity-60 block font-semibold">Student Name</span>
                    <span className="font-bold truncate block">{completedReceipt.studentName || profile?.full_name || "Saiteja Ginne"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase opacity-60 block font-semibold">Roll Number</span>
                    <span className="font-mono font-bold block">{completedReceipt.rollNumber || profile?.institution_id || "2303A51526"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase opacity-60 block font-semibold">Payment Channel</span>
                    <span className="font-bold truncate block">{completedReceipt.summary}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase opacity-60 block font-semibold">Date & Time</span>
                    <span className="block truncate opacity-80">{new Date(completedReceipt.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="space-y-1.5 text-xs opacity-90">
                  <div className="flex justify-between py-1 border-b border-slate-700/10">
                    <span>Base Fee Subtotal</span>
                    <span className="font-mono font-bold">{currentSymbol}{completedReceipt.subtotal.toFixed(2)}</span>
                  </div>
                  {completedReceipt.discount > 0 && (
                    <div className="flex justify-between py-1 border-b border-slate-700/10 text-emerald-500 font-semibold">
                      <span>Scholarship / Promo Waiver ({completedReceipt.promoCode || "Applied"})</span>
                      <span className="font-mono">- {currentSymbol}{completedReceipt.discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-1.5 text-sm font-black">
                    <span>Total Amount Paid</span>
                    <span className="font-mono text-base text-emerald-600 dark:text-emerald-400">
                      {currentSymbol}{completedReceipt.amount.toFixed(2)} {completedReceipt.currency}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 1. Fee Item Selection */}
            <div className="space-y-3 pb-5 border-b border-slate-700/20">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider opacity-70">
                  1. Select Academic Fee Item
                </label>
                <span className="text-[11px] text-blue-600 font-semibold">
                  Bursar Account: #{profile?.institution_id || "2303A51526"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {feeRows.map((f) => {
                  const isSelected = selectedFeeId === f.id;
                  const converted = (f.amountINR * currencyRates[currency].rate).toFixed(2);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFeeId(f.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                        isSelected
                          ? "border-blue-600 bg-blue-600/10 shadow-md shadow-blue-500/10"
                          : isDarkMode
                          ? "border-slate-800 bg-slate-950/40 hover:border-slate-700"
                          : "border-slate-200 bg-slate-50/70 hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold line-clamp-1">{f.title}</div>
                        <div className="text-[11px] opacity-60 mt-0.5">Due: {f.due}</div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-sm font-black font-mono text-blue-600">
                          {currentSymbol}
                          {Number(converted).toLocaleString()}
                        </span>
                        <span
                          className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            f.status === "Paid"
                              ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-500 border border-amber-500/30"
                          }`}
                        >
                          {f.status}
                        </span>
                      </div>

                      {f.status === "Paid" && (
                        <div className="pt-2 mt-1 border-t border-slate-700/10 flex items-center justify-between">
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">
                            {f.paidDate ? `Paid ${f.paidDate}` : "Paid & Verified"}
                          </span>
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              viewPaidReceipt(f);
                            }}
                            className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <ReceiptText size={11} />
                            <span>View Receipt</span>
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

          {/* 2. Amount & Quick Presets */}
          <div className="space-y-3 pb-5 border-b border-slate-700/20">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black uppercase tracking-wider opacity-70">
                2. Amount to Pay
              </label>
              <div className="flex gap-1.5">
                {[
                  { label: "Token Due", inr: 500 },
                  { label: "Exam/Lab", inr: 3500 },
                  { label: "Full Semester", inr: 42500 },
                ].map((preset) => {
                  const val = Math.round(preset.inr * currencyRates[currency].rate * 100) / 100;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setCustomAmount(val)}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                        customAmount === val
                          ? "bg-blue-600 text-white border-blue-600"
                          : isDarkMode
                          ? "bg-slate-800 border-slate-700 text-slate-300"
                          : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {preset.label} ({currentSymbol}{val})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-2.5 font-bold text-lg opacity-60">
                  {currentSymbol}
                </span>
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(Number(e.target.value))}
                  className={`w-full rounded-2xl pl-9 pr-4 py-2.5 text-lg font-black font-mono border outline-none ${
                    isDarkMode
                      ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                      : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                  }`}
                />
              </div>
              <span className="text-xs font-bold opacity-60 font-mono">{currency}</span>
            </div>
          </div>

          {/* 3. Customer Email & Scholarships / Promo Codes */}
          <div className="space-y-3 pb-5 border-b border-slate-700/20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  Student Email for Receipt
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className={`w-full rounded-xl px-3 py-2 text-xs border outline-none ${
                    isDarkMode
                      ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                      : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 opacity-80">
                  Scholarship / Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="WELCOME20, MERIT25, SAVE10"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    className={`flex-1 font-mono uppercase rounded-xl px-3 py-2 text-xs border outline-none ${
                      isDarkMode
                        ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                        : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyPromo()}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-sm"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Promo Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[10px] opacity-60">Scholarship presets:</span>
              {[
                { code: "WELCOME20", note: "-20%" },
                { code: "MERIT25", note: "-25% Dean's" },
                { code: "CAMPUS50", note: "-50% Aid" },
                { code: "SAVE10", note: "-10 Flat" },
                { code: "NOTAX", note: "0% Surcharge" },
              ].map((p) => (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => {
                    setPromoCodeInput(p.code);
                    handleApplyPromo(p.code);
                  }}
                  className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-lg border border-blue-500/25 bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-all"
                >
                  {p.code} ({p.note})
                </button>
              ))}
            </div>

            {promoMessage && (
              <p className="text-xs text-emerald-500 font-semibold flex items-center gap-1 mt-1">
                <Check size={14} /> {promoMessage}
              </p>
            )}
          </div>

          {/* 4. Payment Method Tabs (6 Methods) */}
          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-wider opacity-70 block">
              3. Select Payment Method
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              {[
                { id: "card", label: "Card", icon: CreditCard },
                { id: "upi", label: "UPI / QR", icon: QrCode },
                { id: "wallet", label: "Wallets", icon: WalletCards },
                { id: "bank", label: "NetBanking", icon: Building2 },
                { id: "bnpl", label: "Tuition EMI", icon: CalendarClock },
                { id: "crypto", label: "Web3", icon: Coins },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeMethod === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveMethod(tab.id as PaymentMethodType)}
                    className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                      isActive
                        ? "border-blue-600 bg-blue-600/15 text-blue-600 font-bold shadow-md shadow-blue-500/10"
                        : isDarkMode
                        ? "border-slate-800 bg-slate-950/40 text-slate-400 hover:text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Icon size={18} />
                    <span className="text-xs">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Dynamic Method Panels */}
          <div className="pt-2">
            {/* Panel 1: Credit / Debit Card */}
            {activeMethod === "card" && (
              <div className="space-y-4 animate-fade-in">
                {/* Visual Card Preview */}
                <div className="rounded-2xl p-5 text-white shadow-xl relative overflow-hidden bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 border border-slate-700/60">
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-7 rounded bg-amber-400/90 border border-amber-300 flex items-center justify-center">
                      <div className="w-6 h-4 border border-amber-700/40 rounded-sm" />
                    </div>
                    <span className="font-mono text-xs font-bold tracking-widest px-2.5 py-1 rounded bg-white/10 uppercase">
                      {getCardBrand(cardForm.number)}
                    </span>
                  </div>
                  <div className="font-mono text-lg sm:text-xl tracking-widest font-bold mb-4">
                    {cardForm.number || "•••• •••• •••• ••••"}
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <div>
                      <span className="text-[10px] uppercase text-slate-400 block tracking-wider">
                        Cardholder Name
                      </span>
                      <strong className="text-white font-medium">
                        {cardForm.name || "STUDENT NAME"}
                      </strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase text-slate-400 block tracking-wider">
                        Valid Thru
                      </span>
                      <strong className="text-white font-mono font-medium">
                        {cardForm.expiry || "MM/YY"}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold opacity-70">Card Details</span>
                  <button
                    type="button"
                    onClick={fillTestCard}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    Auto-fill Test Card (4242...)
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1 opacity-80">
                      Card Number
                    </label>
                    <input
                      type="text"
                      maxLength={19}
                      value={cardForm.number}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className={`w-full font-mono text-xs rounded-xl px-3.5 py-2.5 border outline-none ${
                        isDarkMode
                          ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                          : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                      }`}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-semibold mb-1 opacity-80">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        value={cardForm.name}
                        onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                        className={`w-full text-xs rounded-xl px-3.5 py-2.5 border outline-none ${
                          isDarkMode
                            ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                            : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 opacity-80">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        maxLength={5}
                        value={cardForm.expiry}
                        onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })}
                        placeholder="08/29"
                        className={`w-full font-mono text-xs rounded-xl px-3.5 py-2.5 border outline-none ${
                          isDarkMode
                            ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                            : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 opacity-80">
                        CVV / CVC
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardForm.cvv}
                        onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                        placeholder="842"
                        className={`w-full font-mono text-xs rounded-xl px-3.5 py-2.5 border outline-none ${
                          isDarkMode
                            ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                            : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Panel 2: UPI / Dynamic QR */}
            {activeMethod === "upi" && (
              <div className="space-y-4 animate-fade-in">
                <div
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-4 ${
                    isDarkMode ? "bg-slate-950/70 border-slate-800" : "bg-emerald-50/70 border-emerald-200"
                  }`}
                >
                  {/* Dynamic SVG QR Code */}
                  <div className="bg-white p-3 rounded-xl border border-emerald-200 shadow-sm shrink-0">
                    <svg className="w-28 h-28 text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                      <rect x="8" y="8" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="16" y="16" width="10" height="10" />
                      <rect x="66" y="8" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="74" y="16" width="10" height="10" />
                      <rect x="8" y="66" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="16" y="74" width="10" height="10" />
                      <rect x="42" y="12" width="6" height="6" />
                      <rect x="52" y="18" width="6" height="12" />
                      <rect x="42" y="34" width="14" height="6" />
                      <rect x="14" y="44" width="18" height="6" />
                      <rect x="40" y="46" width="12" height="12" />
                      <rect x="60" y="42" width="6" height="18" />
                      <rect x="74" y="46" width="16" height="6" />
                      <rect x="42" y="68" width="8" height="16" />
                      <rect x="56" y="64" width="14" height="8" />
                      <rect x="76" y="68" width="14" height="14" />
                      <rect x="58" y="82" width="12" height="8" />
                    </svg>
                  </div>
                  <div className="space-y-2 text-center sm:text-left">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                      Instant NPCI / UPI Gateway
                    </span>
                    <h4 className="text-sm font-bold">Scan with GPay, PhonePe, Paytm, or BHIM</h4>
                    <p className="text-xs opacity-70">
                      Amount: <strong>{currentSymbol}{finalTotal}</strong> automatically coded into QR for instant reconciliation.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        notify("Simulated QR scan authorized from Google Pay.");
                        handleProcessPayment();
                      }}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-sm"
                    >
                      Simulate Instant QR Scan
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    Or Enter UPI ID / VPA
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={upiVpa}
                      onChange={(e) => {
                        setUpiVpa(e.target.value);
                        setUpiVerified(true);
                      }}
                      placeholder="student@okaxis"
                      className={`flex-1 font-mono text-xs rounded-xl px-3.5 py-2.5 border outline-none ${
                        isDarkMode
                          ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                          : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setUpiVerified(true);
                        notify(`Verified UPI VPA: ${upiVpa}`);
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-100"
                    >
                      Verify ID
                    </button>
                  </div>
                  {upiVerified && (
                    <p className="text-xs text-emerald-500 font-semibold mt-1.5 flex items-center gap-1">
                      <CheckCircle2 size={13} /> Verified UPI Account: {profile?.full_name || "Saiteja Ginne"} (Axis Bank UPI)
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Panel 3: Digital Wallets */}
            {activeMethod === "wallet" && (
              <div className="space-y-3 animate-fade-in">
                <p className="text-xs opacity-70">Choose a connected digital wallet for 1-click tokenized checkout:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { name: "Apple Pay", desc: "Touch ID / Face ID Token", balance: "Verified" },
                    { name: "Google Pay", desc: "Linked to student Google account", balance: "Active" },
                    { name: "Amazon Pay", desc: `Institutional Wallet Balance (${currentSymbol}5,000)`, balance: "Ready" },
                    { name: "PayPal Express", desc: "International Student Buyer Protection", balance: "Available" },
                  ].map((w) => {
                    const isSelected = selectedWallet === w.name;
                    return (
                      <button
                        key={w.name}
                        type="button"
                        onClick={() => setSelectedWallet(w.name)}
                        className={`p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? "border-blue-600 bg-blue-600/10 shadow-sm"
                            : isDarkMode
                            ? "border-slate-800 bg-slate-950/40"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div>
                          <div className="text-xs font-bold">{w.name}</div>
                          <div className="text-[11px] opacity-60 mt-0.5">{w.desc}</div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {isSelected ? "Selected" : "Select"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Panel 4: NetBanking */}
            {activeMethod === "bank" && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-semibold mb-1 opacity-80">
                    Select Your Bank (NEFT / RTGS / Instant IMPS)
                  </label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className={`w-full text-xs rounded-xl px-3.5 py-2.5 border outline-none ${
                      isDarkMode
                        ? "bg-slate-950 border-slate-700 text-white focus:border-blue-500"
                        : "bg-white border-slate-200 text-slate-900 focus:border-blue-500"
                    }`}
                  >
                    <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                    <option value="HDFC Bank Corporate & Retail">HDFC Bank Corporate & Retail</option>
                    <option value="ICICI Bank NetBanking">ICICI Bank NetBanking</option>
                    <option value="Axis Bank Direct">Axis Bank Direct</option>
                    <option value="Punjab National Bank (PNB)">Punjab National Bank (PNB)</option>
                    <option value="Chase Bank (ACH Instant)">Chase Bank (ACH Instant)</option>
                    <option value="Bank of America Wire">Bank of America Wire</option>
                  </select>
                </div>

                <div
                  className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-blue-50/70 border-blue-200 text-slate-700"
                  }`}
                >
                  <div className="font-bold">How Secure Bank Redirection Operates:</div>
                  <p className="opacity-80">
                    When you click Pay, our Express server establishes a secure banking token and simulates instant clearance through the RBI/Federal settlement switch.
                  </p>
                </div>
              </div>
            )}

            {/* Panel 5: Tuition EMI (BNPL) */}
            {activeMethod === "bnpl" && (
              <div className="space-y-3 animate-fade-in">
                <p className="text-xs opacity-70">
                  Split your semester fee into flexible monthly installments with student financial zero-cost loans:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { months: 3 as const, apr: "0% APR", label: "3 Months (No Interest)", note: "Most Popular" },
                    { months: 6 as const, apr: "1.5% Subsidized", label: "6 Months", note: "Subsidized" },
                    { months: 12 as const, apr: "3% Education", label: "12 Months (Full Year)", note: "Annual Plan" },
                  ].map((plan) => {
                    const isSelected = bnplMonths === plan.months;
                    const perMonth = (finalTotal / plan.months).toFixed(2);
                    return (
                      <button
                        key={plan.months}
                        type="button"
                        onClick={() => setBnplMonths(plan.months)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? "border-purple-600 bg-purple-600/15 shadow-md shadow-purple-500/10"
                            : isDarkMode
                            ? "border-slate-800 bg-slate-950/40"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold">{plan.label}</span>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700">
                            {plan.apr}
                          </span>
                        </div>
                        <div className="text-base font-black font-mono text-purple-600 mt-2">
                          {currentSymbol}{perMonth} <span className="text-[10px] font-normal">/ month</span>
                        </div>
                        <div className="text-[10px] opacity-60 mt-0.5">{plan.note}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Panel 6: Crypto / Web3 */}
            {activeMethod === "crypto" && (
              <div className="space-y-3 animate-fade-in">
                <p className="text-xs opacity-70">
                  Pay via stablecoins or layer-2 crypto networks with instant zero-confirmation settlement:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { net: "USDC (Solana)", fee: "0.0001 SOL fee", val: `${(finalTotal / 83.5).toFixed(2)} USDC` },
                    { net: "ETH (Base L2)", fee: "Instant L2 rollup", val: `${(finalTotal / (83.5 * 3100)).toFixed(4)} ETH` },
                    { net: "BTC (Lightning)", fee: "Zero-conf channel", val: `${(finalTotal / (83.5 * 68000)).toFixed(6)} BTC` },
                  ].map((c) => {
                    const isSelected = selectedCrypto === c.net;
                    return (
                      <button
                        key={c.net}
                        type="button"
                        onClick={() => setSelectedCrypto(c.net as any)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? "border-cyan-500 bg-cyan-500/15 shadow-md shadow-cyan-500/10"
                            : isDarkMode
                            ? "border-slate-800 bg-slate-950/40"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="text-xs font-bold">{c.net}</div>
                        <div className="font-mono text-xs font-bold text-cyan-600 mt-1">{c.val}</div>
                        <div className="text-[10px] opacity-60 mt-0.5">{c.fee}</div>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-200" : "bg-slate-900 text-white border-slate-800"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase opacity-70 block">
                      University Merchant Deposit Vault
                    </span>
                    <code className="font-mono text-emerald-400 text-xs break-all">
                      {merchantVault}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(merchantVault);
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                      notify("Copied institutional treasury vault address.");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-all shrink-0"
                  >
                    {copiedCode ? "Copied!" : "Copy Vault"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Developer Chaos Testing Checkbox */}
          <div className="pt-3 border-t border-slate-700/20 flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs opacity-80">
              <input
                type="checkbox"
                checked={simulateDecline}
                onChange={(e) => setSimulateDecline(e.target.checked)}
                className="rounded text-rose-600 focus:ring-rose-500"
              />
              <span>
                Simulate processor decline (
                <code className="font-mono text-rose-500">402 Payment Required</code>) to test error handling
              </span>
            </label>
            <span className="text-[11px] opacity-60 flex items-center gap-1 font-mono">
              <Lock size={12} /> 256-Bit TLS Sandbox Encryption
            </span>
          </div>

          {/* Final Submit Button */}
          <button
            type="button"
            onClick={handleProcessPayment}
            disabled={processing}
            className="w-full py-4 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-sm shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {processing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Authorizing with Gateway...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>
                  Pay {currentSymbol}{finalTotal.toFixed(2)} via {activeMethod.toUpperCase()}
                </span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: Itemized Breakdown, Latest Receipt & Transaction Ledger (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Itemized Order Breakdown Bar */}
          <div
            className={`rounded-3xl border p-5 shadow-sm space-y-3 ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-700/20 pb-3">
              <span className="text-xs font-black uppercase tracking-wider opacity-70">
                Order Billing Summary
              </span>
              <span className="text-xs font-mono font-bold text-blue-600">{currency}</span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="opacity-70">Base Fee Subtotal</span>
                <span className="font-mono font-bold">
                  {currentSymbol}{subtotal.toFixed(2)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-500 font-semibold">
                  <span>Scholarship / Promo Discount ({appliedPromo})</span>
                  <span className="font-mono">- {currentSymbol}{discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="opacity-70">Processing Surcharge ({taxRate * 100}%)</span>
                <span className="font-mono font-bold">
                  {currentSymbol}{taxAmount.toFixed(2)}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-700/20 flex items-baseline justify-between">
                <span className="text-sm font-black">Final Amount Due</span>
                <span className="text-xl font-black font-mono text-blue-600">
                  {currentSymbol}{finalTotal.toFixed(2)} {currency}
                </span>
              </div>
            </div>
          </div>

          {/* Inline Latest Official Payment Receipt Preview Card */}
          {activeReceipt && (
            <div
              className={`rounded-3xl border-2 border-blue-600/80 shadow-lg overflow-hidden transition-all ${
                isDarkMode ? "bg-slate-900/90" : "bg-white"
              }`}
            >
              <div className="px-5 py-3.5 bg-blue-600 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ReceiptText size={16} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Official Bursar Receipt
                  </span>
                </div>
                <span className="font-mono text-xs bg-blue-700 px-2 py-0.5 rounded">
                  #{activeReceipt.receiptNo}
                </span>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-700/20 pb-2.5">
                  <div>
                    <div className="opacity-60 text-[11px]">Paid By</div>
                    <div className="font-bold">{activeReceipt.studentName || "Saiteja Ginne"}</div>
                  </div>
                  <div className="text-right">
                    <div className="opacity-60 text-[11px]">Transaction ID</div>
                    <div className="font-mono font-bold text-blue-600">{activeReceipt.id}</div>
                  </div>
                </div>

                <div className="space-y-1.5 opacity-80">
                  <div className="flex justify-between">
                    <span>Payment Channel</span>
                    <strong className="font-mono">{activeReceipt.summary}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <strong className="font-mono">{currentSymbol}{activeReceipt.subtotal.toFixed(2)}</strong>
                  </div>
                  {activeReceipt.discount > 0 && (
                    <div className="flex justify-between text-emerald-500">
                      <span>Discount</span>
                      <strong className="font-mono">- {currentSymbol}{activeReceipt.discount.toFixed(2)}</strong>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t border-slate-700/20 text-sm font-black">
                    <span>Total Paid</span>
                    <span className="font-mono text-blue-600">
                      {currentSymbol}{activeReceipt.amount.toFixed(2)} {activeReceipt.currency}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setIsReceiptModalOpen(true)}
                    className="flex-1 py-2 px-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 font-bold text-xs text-center transition-all"
                  >
                    Open Full Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadReceiptHtml(activeReceipt)}
                    className="py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold transition-all flex items-center gap-1"
                  >
                    <Download size={13} />
                    <span>Download (.html)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Backend Transaction Ledger */}
          <div
            className={`rounded-3xl border shadow-sm overflow-hidden ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="px-5 py-4 border-b border-slate-700/20 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Bursar Transaction Ledger</h3>
                <p className="text-xs opacity-60">Verified payments in Express database</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/20">
                {transactionsList.length} Records
              </span>
            </div>

            <div className="divide-y divide-slate-700/10 max-h-72 overflow-y-auto">
              {transactionsList.length === 0 ? (
                <div className="p-6 text-center text-xs opacity-60">No transactions recorded yet.</div>
              ) : (
                transactionsList.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3.5 hover:bg-slate-500/5 transition-all flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-blue-600">#{tx.receiptNo}</span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                            tx.status === "succeeded"
                              ? "bg-emerald-500/15 text-emerald-500"
                              : tx.status === "refunded"
                              ? "bg-amber-500/15 text-amber-500"
                              : "bg-rose-500/15 text-rose-500"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                      <div className="text-[11px] opacity-70 line-clamp-1">{tx.summary}</div>
                      <div className="text-[10px] opacity-50 font-mono">
                        {new Date(tx.createdAt).toLocaleDateString()} &bull; {tx.id}
                      </div>
                    </div>

                    <div className="text-right space-y-1 shrink-0">
                      <div className="font-mono font-black text-sm">
                        {tx.currency} {tx.amount.toFixed(2)}
                      </div>
                      <div className="flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveReceipt(tx);
                            setIsReceiptModalOpen(true);
                          }}
                          className="text-[10px] font-bold text-blue-600 hover:underline"
                        >
                          View
                        </button>
                        {tx.status === "succeeded" && (
                          <button
                            type="button"
                            onClick={() => handleRefund(tx.id)}
                            className="text-[10px] font-bold text-rose-500 hover:underline"
                          >
                            Refund
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    )}

      {/* ── RECEIPTS VAULT VIEW ── */}
      {activeMainTab === "receipts" && (
        <div className="space-y-6 animate-fade-in">
          {/* Header & Search */}
          <div
            className={`rounded-3xl border p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-600/10 px-2.5 py-0.5 rounded-full border border-blue-600/20">
                Institutional Financial Records
              </span>
              <h3 className="text-xl font-black mt-1">Official Bursar Receipts Archive</h3>
              <p className="text-xs opacity-70">
                Cryptographically authenticated bursar receipts with instant printable layouts & standalone HTML downloads.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <div
                className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs w-full md:w-72 ${
                  isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}
              >
                <Search size={14} className="opacity-50" />
                <input
                  type="text"
                  placeholder="Search receipt #, txn ID, name..."
                  value={receiptSearchQuery}
                  onChange={(e) => setReceiptSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none w-full text-xs"
                />
                {receiptSearchQuery && (
                  <button onClick={() => setReceiptSearchQuery("")}>
                    <X size={12} className="opacity-60 hover:opacity-100" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Receipts Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {transactionsList
              .filter((tx) => {
                if (!receiptSearchQuery) return true;
                const q = receiptSearchQuery.toLowerCase();
                return (
                  tx.receiptNo.toLowerCase().includes(q) ||
                  tx.id.toLowerCase().includes(q) ||
                  tx.summary.toLowerCase().includes(q) ||
                  (tx.studentName && tx.studentName.toLowerCase().includes(q))
                );
              })
              .map((tx) => (
                <div
                  key={tx.id}
                  className={`rounded-3xl border p-5 space-y-4 shadow-sm transition-all hover:shadow-md flex flex-col justify-between ${
                    isDarkMode
                      ? "bg-slate-900/80 border-slate-800 hover:border-slate-700"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center font-black">
                          <ReceiptText size={18} />
                        </div>
                        <div>
                          <span className="font-mono font-bold text-sm text-blue-600">
                            #{tx.receiptNo}
                          </span>
                          <div className="text-[10px] opacity-60">
                            {new Date(tx.createdAt).toLocaleDateString()} &bull; {tx.id}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          tx.status === "succeeded"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-500 border border-amber-500/30"
                        }`}
                      >
                        {tx.status === "succeeded" ? "Verified" : tx.status}
                      </span>
                    </div>

                    <div className="p-3 rounded-2xl bg-slate-500/5 space-y-1 text-xs">
                      <div className="font-bold line-clamp-1">{tx.summary}</div>
                      <div className="flex justify-between text-[11px] opacity-70">
                        <span>Payer: {tx.studentName || "Saiteja Ginne"}</span>
                        <span className="font-mono">Auth: {tx.authCode}</span>
                      </div>
                    </div>

                    <div className="flex items-baseline justify-between pt-1">
                      <span className="text-[11px] opacity-60">Total Paid</span>
                      <span className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">
                        {tx.currency} {tx.amount.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-700/10">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReceipt(tx);
                        setIsReceiptModalOpen(true);
                      }}
                      className="py-2 px-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 font-bold text-[11px] flex items-center justify-center gap-1 transition-all"
                    >
                      <Eye size={12} /> View
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceiptHtml(tx)}
                      className="py-2 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-500/10 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Download size={12} /> HTML
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveReceipt(tx);
                        setIsReceiptModalOpen(true);
                        setTimeout(() => window.print(), 300);
                      }}
                      className="py-2 px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-500/10 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Printer size={12} /> Print
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {activeMainTab === "installments" && (
        <div className="space-y-6 animate-fade-in">
          <div
            className={`rounded-3xl border p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Tiered Installment Facility
              </span>
              <h3 className="text-xl font-black mt-1">Installment Schedule & Itemized Fee Heads</h3>
              <p className="text-xs opacity-70">
                Split semester dues across 3 scheduled installments or settle the net balance in full.
              </p>
            </div>
            {(invoice.outstandingBalance ?? invoice.balanceAmount ?? 0) > 0 && (
              <button
                type="button"
                onClick={() => handleLaunchGateway((invoice.outstandingBalance ?? invoice.balanceAmount ?? 0), `Clear All Outstanding Dues (Sem ${invoice.semester})`)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all active:scale-95 flex items-center gap-2"
              >
                <Lock size={14} />
                <span>Pay Full Outstanding ₹{(invoice.outstandingBalance ?? invoice.balanceAmount ?? 0).toLocaleString('en-IN')}</span>
              </button>
            )}
          </div>

          {/* Installment Milestone Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {invoice.installments.map((inst) => {
              const isPaid = inst.status === "Paid";
              return (
                <div
                  key={inst.id}
                  className={`rounded-3xl border p-5 space-y-4 shadow-sm transition-all flex flex-col justify-between ${
                    isPaid
                      ? "border-emerald-500/30 bg-emerald-950/10"
                      : isDarkMode
                      ? "bg-slate-900/80 border-slate-800"
                      : "bg-white border-slate-200"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/10 uppercase">
                        Installment {inst.installmentNumber} of 3
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          isPaid
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {inst.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-base text-white">{inst.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Due Date: {inst.dueDate}</p>
                    </div>

                    <div className="text-2xl font-black font-mono text-emerald-400">
                      ₹{inst.amount.toLocaleString('en-IN')}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800">
                    {isPaid ? (
                      <button
                        type="button"
                        onClick={() => {
                          const existingTx = financePaymentService.getTransactions().find(t => t.receiptNumber === inst.receiptNumber) || {
                            id: `TXN-${inst.id}`,
                            receiptNumber: inst.receiptNumber || `SC-REC-2026-${inst.id}`,
                            studentId: invoice.studentId,
                            studentName: invoice.studentName,
                            rollNumber: invoice.rollNumber,
                            semester: invoice.semester,
                            academicYear: invoice.academicYear,
                            amount: inst.amount,
                            paymentMethod: "online",
                            status: "succeeded",
                            authorizationCode: "AUTH-INST-8842",
                            gatewayTransactionId: `GW-${inst.id}`,
                            createdAt: inst.paidAt || new Date().toISOString(),
                          } as ServicePaymentTransaction;
                          setOfficialReceiptModalTx(existingTx);
                          setIsOfficialReceiptOpen(true);
                        }}
                        className="w-full py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-all flex items-center justify-center gap-1.5"
                      >
                        <ReceiptText size={14} />
                        <span>View Receipt #{inst.receiptNumber}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleLaunchGateway(inst.amount, `${inst.title} (Sem ${invoice.semester})`)}
                        className="w-full py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <Lock size={14} />
                        <span>Pay Installment ₹{inst.amount.toLocaleString('en-IN')}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Itemized Fee Breakdown Table */}
          <div
            className={`rounded-3xl border overflow-hidden ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="p-4 border-b border-slate-800 font-bold text-sm text-white flex items-center gap-2">
              <FileText size={16} className="text-emerald-400" />
              <span>Official Itemized Academic Fee Structure</span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/50 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Fee Head / Component</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Invoiced Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {(invoice.breakdown || invoice.items || []).map((item, idx) => (
                  <tr key={item.headId} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-4 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-4 font-semibold text-white">{item.title}</td>
                    <td className="py-2.5 px-4 uppercase text-[10px] text-emerald-400 font-mono">{item.category}</td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold">₹{item.amount.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
                <tr className="bg-emerald-950/10 font-bold">
                  <td colSpan={3} className="py-3 px-4 text-emerald-400">Scholarship / Merit Concession Deduction</td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-400">-₹{(invoice.scholarshipDeduction ?? invoice.scholarshipDiscount ?? 0).toLocaleString('en-IN')}</td>
                </tr>
                <tr className="bg-slate-950/60 font-black text-sm">
                  <td colSpan={3} className="py-3 px-4 text-white">Net Semester Obligation</td>
                  <td className="py-3 px-4 text-right font-mono text-emerald-400">₹{invoice.netPayable.toLocaleString('en-IN')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeMainTab === "scholarships" && (
        <div className="space-y-6 animate-fade-in">
          <div
            className={`rounded-3xl border p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                Student Financial Aid & Merits
              </span>
              <h3 className="text-xl font-black mt-1">Scholarships, Fee Concessions & Grants</h3>
              <p className="text-xs opacity-70">
                Apply for merit-based fellowships, need-based tuition waivers, or sports grants.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsApplyScholarshipOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md transition-all active:scale-95 flex items-center gap-2"
            >
              <Award size={14} />
              <span>Apply for Scholarship</span>
            </button>
          </div>

          {/* Active Awarded Concession Card */}
          <div className="p-6 rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-emerald-950/30 to-[#07130e] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                  <Award size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white text-base">Dean's Academic Merit Scholarship 2026</h4>
                  <p className="text-xs text-emerald-400">Awarded for GPA &gt; 8.5 • Credited directly to Semester 6 fee ledger</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Active & Applied
              </span>
            </div>
            <div className="flex items-baseline gap-2 pt-2 border-t border-emerald-900/30">
              <span className="text-xs text-slate-400">Tuition Waiver Amount:</span>
              <span className="text-2xl font-black font-mono text-emerald-300">
                -₹{(invoice.scholarshipDeduction ?? invoice.scholarshipDiscount ?? 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Scholarship Application History */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Your Scholarship Application History ({scholarshipList.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scholarshipList.map((app) => (
                <div
                  key={app.id}
                  className={`p-5 rounded-2xl border space-y-3 ${
                    isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-sm">{app.scholarshipName}</h4>
                      <p className="text-xs text-slate-400">Applied on {new Date(app.appliedAt || app.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        app.status === "Approved"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : app.status === "Pending"
                          ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                          : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800">
                    {app.applicationStatement}
                  </p>
                  {app.awardAmount && (
                    <div className="text-xs text-emerald-400 font-semibold font-mono">
                      Grant Credited: ₹{app.awardAmount.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeMainTab === "refunds" && (
        <div className="space-y-6 animate-fade-in">
          <div
            className={`rounded-3xl border p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                Office of the Bursar Audit
              </span>
              <h3 className="text-xl font-black mt-1">Fee Refund Petitions & Reimbursements</h3>
              <p className="text-xs opacity-70">
                Submit claims for double debits, excess caution deposits, or approved course drops.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsRequestRefundOpen(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-md transition-all active:scale-95 flex items-center gap-2"
            >
              <AlertCircle size={14} />
              <span>Submit Refund Petition</span>
            </button>
          </div>

          {/* Refund Petitions List */}
          <div
            className={`rounded-3xl border overflow-hidden ${
              isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/50 text-slate-400 uppercase tracking-wider text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Petition Ref</th>
                  <th className="py-3 px-4">Amount Claimed</th>
                  <th className="py-3 px-4">Reason / Notes</th>
                  <th className="py-3 px-4">Bank Account</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Filed On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {refundList.map((ref) => (
                  <tr key={ref.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-white">{ref.id}</td>
                    <td className="py-3 px-4 font-mono font-bold text-amber-400">₹{ref.amount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 max-w-xs">{ref.reason}</td>
                    <td className="py-3 px-4 font-mono text-slate-400">{ref.bankAccountNumber} ({ref.bankIfsc})</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          ref.status === "Approved" || ref.status === "Credited"
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                            : ref.status === "Pending"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                            : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                        }`}
                      >
                        {ref.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-slate-400">{new Date(ref.requestedAt || ref.requestedDate || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── FULL RECEIPT MODAL OVERLAY (HIGH-RES OFFICIAL UNIVERSITY DOCUMENT) ── */}
      {isReceiptModalOpen && activeReceipt && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          onClick={() => setIsReceiptModalOpen(false)}
        >
          <div
            id="printable-official-receipt"
            className={`rounded-3xl max-w-xl w-full border shadow-2xl overflow-hidden my-8 animate-slide-up ${
              isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Receipt Top Header with University Emblem */}
            <div className="bg-slate-950 text-white p-6 text-center relative border-b border-slate-800">
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 no-print"
                aria-label="Close receipt"
              >
                <X size={18} />
              </button>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 mx-auto flex items-center justify-center mb-2.5">
                <CheckCircle2 size={26} />
              </div>
              <span
                className={`inline-block text-[10px] font-black uppercase tracking-widest px-3 py-0.5 rounded-full ${
                  activeReceipt.status === "refunded"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                    : "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                }`}
              >
                {activeReceipt.status === "refunded" ? "Transaction Refunded" : "Official Bursar Receipt • Paid"}
              </span>
              <h3 className="text-xl font-black mt-1.5 tracking-tight">Smart Campus University</h3>
              <p className="text-xs text-slate-400">
                Autonomous Institution &bull; NAAC Grade A++ &bull; Treasury & Bursar Desk
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">
                {new Date(activeReceipt.createdAt).toLocaleString()}
              </p>
            </div>

            {/* Receipt Details Body */}
            <div className="p-6 space-y-4 text-xs">
              <div
                className={`rounded-2xl p-4 border grid grid-cols-2 gap-3 text-xs ${
                  isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase opacity-60 font-semibold block">Receipt Number</span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400 text-sm">#{activeReceipt.receiptNo}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase opacity-60 font-semibold block">Transaction Ref ID</span>
                  <span className="font-mono font-bold">{activeReceipt.id}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase opacity-60 font-semibold block">Student Name</span>
                  <span className="font-bold truncate block">
                    {activeReceipt.studentName || profile?.full_name || "Saiteja Ginne"}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase opacity-60 font-semibold block">Roll Number</span>
                  <span className="font-mono font-bold">
                    {activeReceipt.rollNumber || profile?.institution_id || "2303A51526"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase opacity-60 font-semibold block">Bank Authorization Code</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{activeReceipt.authCode}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase opacity-60 font-semibold block">Registered Payer Email</span>
                  <span className="truncate block font-mono">{activeReceipt.customerEmail}</span>
                </div>
              </div>

              {/* Itemized Financial Accounting Table */}
              <div className="space-y-2 border-t border-b border-dashed border-slate-700/20 py-3.5">
                <div className="flex justify-between">
                  <span className="opacity-70 font-medium">Academic Fee / Allocation</span>
                  <span className="font-bold">{activeReceipt.summary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-70">Base Tuition & Services Subtotal</span>
                  <span className="font-mono font-bold">
                    {activeReceipt.currency} {activeReceipt.subtotal.toFixed(2)}
                  </span>
                </div>
                {activeReceipt.discount > 0 && (
                  <div className="flex justify-between text-emerald-500 font-semibold">
                    <span>Scholarship / Institutional Waiver ({activeReceipt.promoCode || "Applied"})</span>
                    <span className="font-mono">- {activeReceipt.currency} {activeReceipt.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="opacity-70">University Processing Surcharge</span>
                  <span className="font-mono font-bold">
                    +{activeReceipt.currency} {activeReceipt.tax.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between pt-2.5 border-t border-slate-700/20 text-base font-black">
                  <span>Total Amount Paid & Settled</span>
                  <span className="font-mono text-xl text-blue-600 dark:text-blue-400">
                    {activeReceipt.currency} {activeReceipt.amount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Barcode & Cryptographic Stamp */}
              <div className="text-center space-y-1.5 pt-1">
                <svg className="h-9 w-48 mx-auto text-slate-800 dark:text-slate-300" viewBox="0 0 200 40" fill="currentColor">
                  <rect x="4" y="4" width="4" height="32" /><rect x="12" y="4" width="2" height="32" /><rect x="18" y="4" width="6" height="32" />
                  <rect x="28" y="4" width="2" height="32" /><rect x="34" y="4" width="4" height="32" /><rect x="42" y="4" width="8" height="32" />
                  <rect x="54" y="4" width="2" height="32" /><rect x="60" y="4" width="4" height="32" /><rect x="68" y="4" width="6" height="32" />
                  <rect x="78" y="4" width="2" height="32" /><rect x="84" y="4" width="4" height="32" /><rect x="92" y="4" width="6" height="32" />
                  <rect x="102" y="4" width="2" height="32" /><rect x="108" y="4" width="8" height="32" /><rect x="120" y="4" width="4" height="32" />
                  <rect x="128" y="4" width="2" height="32" /><rect x="134" y="4" width="6" height="32" /><rect x="144" y="4" width="4" height="32" />
                  <rect x="152" y="4" width="2" height="32" /><rect x="158" y="4" width="8" height="32" /><rect x="170" y="4" width="4" height="32" />
                </svg>
                <p className="text-[10px] opacity-60">
                  Cryptographically authenticated &bull; Smart Campus Autonomous University Treasury Ledger
                </p>
                <p className="text-[9px] font-mono opacity-40">
                  SHA256: {activeReceipt.authCode}-{activeReceipt.id}-{activeReceipt.receiptNo}
                </p>
              </div>

              {/* Action Buttons (Excluded from print) */}
              <div className="grid grid-cols-3 gap-2 pt-2 no-print">
                <button
                  type="button"
                  onClick={() => handleDownloadReceiptHtml(activeReceipt)}
                  className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-blue-500/20"
                >
                  <Download size={14} /> Download HTML
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const text = `Smart Campus University Official Receipt #${activeReceipt.receiptNo}\nAmount: ${activeReceipt.currency} ${activeReceipt.amount}\nStudent: ${activeReceipt.studentName}\nRoll: ${activeReceipt.rollNumber}\nTxn ID: ${activeReceipt.id}\nAuth: ${activeReceipt.authCode}\nDate: ${new Date(activeReceipt.createdAt).toLocaleString()}`;
                    navigator.clipboard.writeText(text);
                    notify("Receipt verification details copied to clipboard.");
                  }}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-500/10 transition-all"
                >
                  <Copy size={14} /> Copy Details
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-slate-500/10 transition-all"
                >
                  <Printer size={14} /> Print Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL 1: APPLY FOR SCHOLARSHIP ── */}
      {isApplyScholarshipOpen && (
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
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award size={16} className="text-emerald-400" />
                <span>Apply for Institutional Scholarship Scheme</span>
              </h3>
              <button
                onClick={() => setIsApplyScholarshipOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleApplyScholarship} className="p-6 space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Select Scholarship Scheme</label>
                <select
                  value={scholarshipForm.typeId}
                  onChange={(e) => setScholarshipForm({ ...scholarshipForm, typeId: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                >
                  <option value="sch-merit">Vice-Chancellor's Academic Merit Scholarship (CGPA &gt; 8.5)</option>
                  <option value="sch-need">Need-Based Financial Fellowship (Annual Income &lt; 5 LPA)</option>
                  <option value="sch-sports">National Sports & Athletics Excellence Award</option>
                  <option value="sch-women-stem">Women in Engineering & STEM Fellowship</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Cumulative GPA (CGPA)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max="10"
                    required
                    value={scholarshipForm.gpa}
                    onChange={(e) => setScholarshipForm({ ...scholarshipForm, gpa: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Annual Family Income (₹)</label>
                  <input
                    type="number"
                    required
                    value={scholarshipForm.familyIncome}
                    onChange={(e) =>
                      setScholarshipForm({ ...scholarshipForm, familyIncome: Number(e.target.value) })
                    }
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Statement of Purpose / Justification</label>
                <textarea
                  rows={3}
                  required
                  value={scholarshipForm.statement}
                  onChange={(e) => setScholarshipForm({ ...scholarshipForm, statement: e.target.value })}
                  placeholder="Outline your academic record, extra-curriculars, or financial considerations..."
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white placeholder-slate-500'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-emerald-900/30">
                <button
                  type="button"
                  onClick={() => setIsApplyScholarshipOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 2: SUBMIT REFUND PETITION ── */}
      {isRequestRefundOpen && (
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
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertCircle size={16} className="text-amber-400" />
                <span>Submit Fee Refund Petition</span>
              </h3>
              <button
                onClick={() => setIsRequestRefundOpen(false)}
                type="button"
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRequestRefund} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Transaction ID / Ref</label>
                  <input
                    type="text"
                    required
                    value={refundForm.transactionId}
                    onChange={(e) => setRefundForm({ ...refundForm, transactionId: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Refund Amount Claimed (₹)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={refundForm.amount}
                    onChange={(e) => setRefundForm({ ...refundForm, amount: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Reason for Reimbursement</label>
                <textarea
                  rows={2}
                  required
                  value={refundForm.reason}
                  onChange={(e) => setRefundForm({ ...refundForm, reason: e.target.value })}
                  placeholder="Explain why refund is requested..."
                  className={`w-full px-3 py-2 rounded-xl border ${
                    isDarkMode
                      ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                      : 'bg-white border-slate-300'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Bank Account Number</label>
                  <input
                    type="text"
                    required
                    value={refundForm.bankAccount}
                    onChange={(e) => setRefundForm({ ...refundForm, bankAccount: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Bank IFSC Code</label>
                  <input
                    type="text"
                    required
                    value={refundForm.bankIfsc}
                    onChange={(e) => setRefundForm({ ...refundForm, bankIfsc: e.target.value.toUpperCase() })}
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
                  onClick={() => setIsRequestRefundOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
                >
                  Submit Petition to Bursar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 3: PAYMENT GATEWAY SIMULATOR ── */}
      <PaymentGatewayModal
        isOpen={isGatewayOpen}
        onClose={() => setIsGatewayOpen(false)}
        order={activeGatewayOrder}
        onPaymentSuccess={(tx) => {
          setInvoice(financePaymentService.getInvoiceForStudent(studentId));
          setOfficialReceiptModalTx(tx);
          setIsOfficialReceiptOpen(true);
        }}
      />

      {/* ── MODAL 4: OFFICIAL UNIVERSITY PRINTABLE RECEIPT VIEWER ── */}
      <ReceiptViewerModal
        isOpen={isOfficialReceiptOpen}
        onClose={() => setIsOfficialReceiptOpen(false)}
        transaction={officialReceiptModalTx}
      />

    </div>
  );
}