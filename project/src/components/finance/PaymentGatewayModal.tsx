import React, { useState } from 'react';
import {
  X,
  CreditCard,
  QrCode,
  Building2,
  Wallet,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Smartphone,
  Info,
  Check,
  RefreshCw,
} from 'lucide-react';
import { PaymentOrder, PaymentTransactionRecord, PaymentMethod } from '../../types/financePayment.types';
import { financePaymentService } from '../../services/financePaymentService';
import { useToast } from '../../context/ToastContext';
import { useTheme } from '../../context/ThemeContext';

interface PaymentGatewayModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: PaymentOrder | null;
  onPaymentSuccess: (transaction: PaymentTransactionRecord) => void;
}

export const PaymentGatewayModal: React.FC<PaymentGatewayModalProps> = ({
  isOpen,
  onClose,
  order,
  onPaymentSuccess,
}) => {
  const { notify } = useToast();
  const { isDarkMode } = useTheme();

  const [activeTab, setActiveTab] = useState<PaymentMethod>('upi');
  const [processing, setProcessing] = useState(false);
  const [processStep, setProcessStep] = useState<string>('');
  const [simulateFailure, setSimulateFailure] = useState(false);

  // UPI State
  const [upiVpa, setUpiVpa] = useState('student@okaxis');
  const [upiVerified, setUpiVerified] = useState(true);

  // Card Form State
  const [cardNumber, setCardNumber] = useState('4532 8912 3456 7890');
  const [cardHolder, setCardHolder] = useState(order?.studentName.toUpperCase() || 'SAITEJA GINNE');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('421');

  // Net Banking State
  const [selectedBank, setSelectedBank] = useState('State Bank of India (SBI)');

  // Wallet State
  const [selectedWallet, setSelectedWallet] = useState('Paytm Wallet');

  if (!isOpen || !order) return null;

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.match(/.{1,4}/g)?.join(' ') || raw;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length > 2) {
      setCardExpiry(`${raw.slice(0, 2)}/${raw.slice(2)}`);
    } else {
      setCardExpiry(raw);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
  };

  const handleInitiatePayment = async () => {
    setProcessing(true);
    setProcessStep('Connecting to Banking Gateway Engine...');

    try {
      await new Promise((res) => setTimeout(res, 600));
      setProcessStep('Verifying Payment Credentials & Token...');

      await new Promise((res) => setTimeout(res, 700));
      setProcessStep('Executing Dual 256-Bit Ledger Settlement...');

      let paymentDetails: Record<string, any> = {};
      if (activeTab === 'upi') {
        paymentDetails = { upiVpa };
      } else if (activeTab === 'card') {
        paymentDetails = {
          last4: cardNumber.replace(/\s/g, '').slice(-4) || '7890',
          cardBrand: cardNumber.startsWith('4') ? 'Visa' : 'Mastercard',
          cardHolder,
        };
      } else if (activeTab === 'netbanking') {
        paymentDetails = { bankName: selectedBank };
      } else if (activeTab === 'wallet') {
        paymentDetails = { walletProvider: selectedWallet };
      }

      const result = await financePaymentService.verifyAndProcessPayment({
        orderId: order?.id || order?.orderId || '',
        paymentMethod: activeTab,
        paymentDetails,
        simulateFailure,
      });

      if (!result.success || !result.transaction) {
        throw new Error(result.error || 'Payment declined by banking gateway');
      }

      setProcessStep('Payment Authorized! Generating Official University Receipt...');
      await new Promise((res) => setTimeout(res, 400));

      notify(`Payment Successful! Receipt #${result.transaction.receiptNumber} generated.`);
      onPaymentSuccess(result.transaction);
      onClose();
    } catch (err: any) {
      notify(err.message || 'Payment simulation failed');
    } finally {
      setProcessing(false);
      setProcessStep('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-2xl flex flex-col rounded-3xl border shadow-2xl overflow-hidden ${
          isDarkMode
            ? 'bg-[#0b1712] border-emerald-900/40 text-emerald-100'
            : 'bg-white border-emerald-200 text-slate-800'
        }`}
      >
        {/* Header Bar */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-b ${
            isDarkMode
              ? 'bg-[#0f2119] border-emerald-900/30'
              : 'bg-emerald-50/80 border-emerald-100'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Lock className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Smart Campus Payment Gateway
                <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  PCI-DSS SECURE
                </span>
              </h3>
              <p className={`text-xs ${isDarkMode ? 'text-emerald-400/70' : 'text-emerald-700'}`}>
                Order ID: <span className="font-mono">{order.id}</span> • {order.studentName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={processing}
            type="button"
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Amount Summary Ribbon */}
        <div
          className={`px-6 py-3 border-b flex items-center justify-between text-xs ${
            isDarkMode ? 'bg-[#08130e] border-emerald-900/20' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div>
            <span className="text-slate-400">Description: </span>
            <span className="font-medium text-white">{order.purpose}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Total Payable:</span>
            <span className="text-lg font-black font-mono text-emerald-400">
              ₹{order.amount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-6 space-y-5">
          {/* Payment Method Selector Tabs */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'upi', label: 'UPI / QR', icon: QrCode },
              { id: 'card', label: 'Cards', icon: CreditCard },
              { id: 'netbanking', label: 'Net Banking', icon: Building2 },
              { id: 'wallet', label: 'Wallets', icon: Wallet },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as PaymentMethod)}
                  disabled={processing}
                  className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all ${
                    isActive
                      ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/40'
                      : isDarkMode
                      ? 'bg-[#0f2119]/50 border-emerald-900/30 text-slate-400 hover:text-white hover:bg-emerald-950/30'
                      : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  <span className="text-xs font-semibold">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab 1: UPI / QR Code */}
          {activeTab === 'upi' && (
            <div className="space-y-4">
              <div
                className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center gap-5 ${
                  isDarkMode ? 'bg-[#08130e] border-emerald-900/30' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="w-32 h-32 bg-white rounded-2xl p-2 flex flex-col items-center justify-center shadow-md shrink-0 border border-slate-200">
                  <QrCode className="w-20 h-20 text-emerald-950" />
                  <span className="text-[9px] font-bold text-slate-800 tracking-wider mt-1">
                    SCAN & PAY ₹{order.amount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="space-y-2 text-xs flex-1">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    Instant UPI QR Code
                  </div>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Scan with any UPI app (Google Pay, PhonePe, Paytm, BHIM, Cred) to authorize
                    settlement instantly.
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      GPay
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      PhonePe
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      Paytm
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                      BHIM UPI
                    </span>
                  </div>
                </div>
              </div>

              {/* VPA Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Or enter your UPI VPA / ID</label>
                <div className="relative">
                  <input
                    type="text"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    placeholder="e.g. mobile@upi or username@okaxis"
                    className={`w-full px-4 py-2.5 rounded-xl border text-xs font-mono transition-all ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white focus:border-emerald-500'
                        : 'bg-white border-slate-300 text-slate-900 focus:border-emerald-600'
                    }`}
                  />
                  <div className="absolute right-3 top-2.5 flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Verified VPA
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Credit / Debit Cards */}
          {activeTab === 'card' && (
            <div className="space-y-4">
              {/* Virtual Card Graphic */}
              <div className="relative h-44 rounded-2xl bg-gradient-to-tr from-emerald-950 via-[#0a2318] to-teal-900 p-5 border border-emerald-500/30 text-white shadow-xl flex flex-col justify-between overflow-hidden">
                <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl" />
                <div className="flex items-center justify-between">
                  <div className="w-10 h-7 rounded bg-amber-400/80 border border-amber-300/60 shadow-inner flex items-center justify-center">
                    <div className="w-6 h-4 border border-amber-800/40 rounded-sm" />
                  </div>
                  <span className="text-xs font-black tracking-widest text-emerald-300 italic">
                    SMART CAMPUS DEBIT
                  </span>
                </div>
                <div className="font-mono text-lg tracking-widest font-semibold text-emerald-100">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <div className="text-[9px] uppercase tracking-wider text-slate-400">Card Holder</div>
                    <div className="font-semibold tracking-wider">{cardHolder || 'STUDENT NAME'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] uppercase tracking-wider text-slate-400">Expires</div>
                    <div className="font-mono font-semibold">{cardExpiry || 'MM/YY'}</div>
                  </div>
                </div>
              </div>

              {/* Card Input Fields */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="col-span-2 space-y-1">
                  <label className="font-medium text-slate-300">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="1234 5678 9012 3456"
                    className={`w-full px-3.5 py-2.5 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white focus:border-emerald-500'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="font-medium text-slate-300">Cardholder Name</label>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="NAME ON CARD"
                    className={`w-full px-3.5 py-2.5 rounded-xl border ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white focus:border-emerald-500'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-slate-300">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    className={`w-full px-3.5 py-2.5 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white focus:border-emerald-500'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-medium text-slate-300">CVV / CVC</label>
                  <input
                    type="password"
                    value={cardCvv}
                    onChange={handleCvvChange}
                    placeholder="•••"
                    className={`w-full px-3.5 py-2.5 rounded-xl border font-mono ${
                      isDarkMode
                        ? 'bg-[#0f241a] border-emerald-900/40 text-white focus:border-emerald-500'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Net Banking */}
          {activeTab === 'netbanking' && (
            <div className="space-y-3">
              <label className="text-xs font-medium text-slate-300">Select Bank for Direct Debit</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  'State Bank of India (SBI)',
                  'HDFC Bank',
                  'ICICI Bank',
                  'Axis Bank',
                  'Punjab National Bank',
                  'Kotak Mahindra Bank',
                ].map((bank) => {
                  const isSel = selectedBank === bank;
                  return (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                        isSel
                          ? 'bg-emerald-500/20 border-emerald-500 text-white font-semibold'
                          : isDarkMode
                          ? 'bg-[#0f2119]/60 border-emerald-900/30 text-slate-300 hover:bg-emerald-950/40'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {bank}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 4: Wallets */}
          {activeTab === 'wallet' && (
            <div className="space-y-3">
              <label className="text-xs font-medium text-slate-300">Select Digital Wallet</label>
              <div className="grid grid-cols-2 gap-2">
                {['Paytm Wallet', 'Amazon Pay', 'PhonePe Wallet', 'Airtel Money'].map((wallet) => {
                  const isSel = selectedWallet === wallet;
                  return (
                    <button
                      key={wallet}
                      type="button"
                      onClick={() => setSelectedWallet(wallet)}
                      className={`p-3 rounded-xl border text-left text-xs font-medium transition-all ${
                        isSel
                          ? 'bg-emerald-500/20 border-emerald-500 text-white font-semibold'
                          : isDarkMode
                          ? 'bg-[#0f2119]/60 border-emerald-900/30 text-slate-300 hover:bg-emerald-950/40'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {wallet}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Test Mode Simulator Box */}
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between text-xs ${
              simulateFailure
                ? 'bg-rose-950/30 border-rose-800/50 text-rose-300'
                : isDarkMode
                ? 'bg-[#08130e] border-emerald-900/30 text-slate-400'
                : 'bg-slate-50 border-slate-200 text-slate-600'
            }`}
          >
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {simulateFailure
                  ? 'Simulating Banking Decline / Gateway Timeout error'
                  : 'Test Simulator: Payment will succeed and generate official receipt'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSimulateFailure(!simulateFailure)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                simulateFailure
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {simulateFailure ? 'Decline Mode Active' : 'Toggle Fail Mode'}
            </button>
          </div>

          {/* Processing Status Feedback */}
          {processing && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 animate-pulse">
              <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
              <span className="text-xs font-medium text-emerald-300">{processStep}</span>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div
          className={`flex items-center justify-between px-6 py-4 border-t text-xs ${
            isDarkMode
              ? 'bg-[#0f2119] border-emerald-900/30 text-slate-400'
              : 'bg-emerald-50/70 border-emerald-100 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>256-bit Encrypted Transaction</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              disabled={processing}
              type="button"
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleInitiatePayment}
              disabled={processing}
              type="button"
              className="flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white transition-all shadow-lg shadow-emerald-950/40 disabled:opacity-50"
            >
              {processing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Pay ₹{order.amount.toLocaleString('en-IN')} Securely</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
