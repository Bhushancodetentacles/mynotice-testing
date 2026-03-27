import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  CreditCard,
  Shield,
  Calendar,
  MapPin,
  Receipt,
  CheckCircle2,
  Clock,
  XCircle,
  IndianRupee,
  Download,
  Trash2,
  AlertTriangle,
  X,
  Building2,
  FileText,
  Eye,
  RefreshCw,
  Smartphone,
  Printer
} from 'lucide-react';
import * as adminService from '../../services/admin.service';
import config from '../../config/env.config';

const BACKEND_ORIGIN = config.apiUrl.replace(/\/api$/, '');

interface UserData {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  pan: string;
  gstin?: string;
  role: string;
  status: string;
  isSubscribed: boolean;
  subscriptionPlan?: string;
  subscriptionExpiry?: string;
  createdAt: string;
}

interface PaymentMethodInfo {
  _id: string;
  methodType: 'card' | 'upi';
  last4?: string;
  network?: string;
  expiryMonth?: number;
  expiryYear?: number;
  upiId?: string;
  isDefault: boolean;
}

interface SubscriptionInfo {
  _id: string;
  type: string;
  planId: string;
  orderId?: string;
  status: 'active' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  totalAmount: number;
  autoRenewal: boolean;
  autoRenewalEnabledAt?: string;
  paymentMethodId?: PaymentMethodInfo;
  nextRenewalDate?: string;
  renewalStatus?: 'pending' | 'processing' | 'failed' | 'success';
  retryCount: number;
  lastRenewalAttempt?: string;
}

interface Order {
  _id: string;
  // User snapshot
  fullName?: string;
  email?: string;
  mobile?: string;
  pan?: string;
  gstin?: string;
  // Plan details
  planId: string;
  planName: string;
  planPrice?: number;
  planPeriod?: string;
  // Pricing
  baseAmount?: number;
  amount?: number;
  gstAmount: number;
  totalAmount: number;
  extraGstinCount?: number;
  extraGstinAmount?: number;
  // Multi-plan
  additionalPlans?: string[];
  serviceDetails?: {
    planId: string;
    comboGstins?: string[];
    gstin?: string;
    pan?: string;
    comboPan?: string;
    noticeType?: 'gst' | 'income_tax';
    documentUrls?: string[];
  }[];
  status: string;
  razorpayPaymentId?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  invoiceNumber?: string;
  createdAt: string;
}

export default function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchUserData();
    }
  }, [id]);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const response = await adminService.getUserById(id!) as any;
      setUser(response?.user || null);
      setOrders(response?.orders || []);
      setSubscriptions(response?.subscriptions || []);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    if (amount === undefined || amount === null) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <CheckCircle2 className="w-3 h-3" />
            Active
          </span>
        );
      case 'inactive':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            <XCircle className="w-3 h-3" />
            Inactive
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
            {status}
          </span>
        );
    }
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
            <CheckCircle2 className="w-3 h-3" />
            Paid
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
            <Clock className="w-3 h-3" />
            Pending
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
            <XCircle className="w-3 h-3" />
            Failed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
            {status}
          </span>
        );
    }
  };

  const getSubscriptionStatus = (expiryDate?: string) => {
    if (!expiryDate) return { label: 'No Expiry', color: 'text-slate-500', bgColor: 'bg-slate-100' };
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: 'Expired', color: 'text-red-700', bgColor: 'bg-red-100' };
    if (diffDays <= 30) return { label: `Expires in ${diffDays} days`, color: 'text-amber-700', bgColor: 'bg-amber-100' };
    return { label: 'Active', color: 'text-green-700', bgColor: 'bg-green-100' };
  };

  const handleDelete = async () => {
    if (!user) return;

    try {
      setIsDeleting(true);
      await adminService.deleteUser(user._id);
      setIsDeleteModalOpen(false);
      navigate('/admin/users');
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert('Failed to delete user. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportOrders = () => {
    if (!orders || orders.length === 0) return;

    const csv = [
      ['Invoice', 'Plan', 'Amount', 'Extra GSTINs', 'Extra GSTIN Amount', 'Total', 'Status', 'Date'].join(','),
      ...orders.map(o => [
        o.invoiceNumber || '-',
        o.planName,
        o.baseAmount || o.amount || 0,
        o.extraGstinCount || 0,
        o.extraGstinAmount || 0,
        o.totalAmount || 0,
        o.status,
        formatDate(o.createdAt)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user?.fullName}-orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-8 h-8 border-2 border-[#356C37]/30 border-t-[#356C37] rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <User className="w-16 h-16 mx-auto mb-4 text-slate-300" />
        <h2 className="text-xl font-bold text-slate-800 mb-2">User not found</h2>
        <button
          onClick={() => navigate('/admin/users')}
          className="px-4 py-2 bg-[#356C37] text-white rounded-lg hover:bg-[#2d5c2f] transition-colors"
        >
          Back to Users
        </button>
      </div>
    );
  }

  const totalSpent = orders.filter(o => o.status === 'completed' || o.status === 'paid').reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const getPlanColor = (planId: string) => {
    switch (planId) {
      case 'gst-notice-alerts':
        return 'bg-[#356C37]/10 text-[#356C37]';
      case 'income-tax-alerts':
        return 'bg-orange-100 text-orange-700';
      case 'gst-it-combo':
        return 'bg-purple-100 text-purple-700';
      case 'tax-notice-support':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  const getPlanName = (planId: string) => {
    switch (planId) {
      case 'gst-notice-alerts':
        return 'GST Notice Alerts';
      case 'income-tax-alerts':
        return 'Income Tax Alerts';
      case 'gst-it-combo':
        return 'GST + Income Tax Alert';
      case 'tax-notice-support':
        return 'Tax Notice Support';
      default:
        return planId;
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewModalOpen(true);
  };

  const getPlanPrice = (planId: string) => {
    switch (planId) {
      case 'gst-notice-alerts': return 499;
      case 'income-tax-alerts': return 499;
      case 'gst-it-combo': return 799;
      case 'tax-notice-support': return 999;
      default: return 0;
    }
  };

  const getPlanPeriod = (planId: string) => {
    switch (planId) {
      case 'gst-notice-alerts':
      case 'income-tax-alerts':
      case 'gst-it-combo':
        return 'year';
      case 'tax-notice-support':
        return 'per notice';
      default:
        return '';
    }
  };

  const handlePrintInvoice = () => {
    if (!selectedOrder) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const invoiceHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${selectedOrder.invoiceNumber || selectedOrder._id}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; max-width: 700px; margin: 0 auto; padding: 40px; color: #1a1a1a; }
          .header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 30px; border-bottom: 2px solid #356C37; margin-bottom: 30px; }
          .logo { font-size: 24px; font-weight: 700; color: #356C37; }
          .status { background: #356C37; color: white; padding: 6px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
          .section { background: #f8fafc; padding: 20px; border-radius: 12px; }
          .section-title { font-size: 11px; font-weight: 600; color: #64748b; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.05em; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th { background: #f1f5f9; padding: 12px; text-align: left; font-size: 11px; font-weight: 600; text-transform: uppercase; color: #64748b; }
          td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
          .total-row { font-weight: 600; }
          .grand-total { font-size: 16px; color: #356C37; border-top: 2px solid #e2e8f0; }
          .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; text-align: center; color: #64748b; font-size: 11px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">MyNotice Alert</div>
          <div class="status">${selectedOrder.status.toUpperCase()}</div>
        </div>

        <div class="grid">
          <div class="section">
            <div class="section-title">Billed To</div>
            <p style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">${selectedOrder.fullName || user?.fullName || 'N/A'}</p>
            <p style="color: #64748b; font-size: 13px;">${selectedOrder.email || user?.email || '-'}</p>
          </div>

          <div class="section">
            <div class="section-title">Invoice Details</div>
            <p style="font-size: 13px; margin-bottom: 4px;"><span style="color: #64748b;">Invoice:</span> ${selectedOrder.invoiceNumber || selectedOrder._id.slice(-8).toUpperCase()}</p>
            <p style="font-size: 13px; margin-bottom: 4px;"><span style="color: #64748b;">Date:</span> ${formatDate(selectedOrder.createdAt)}</p>
            <p style="font-size: 13px;"><span style="color: #64748b;">Payment ID:</span> ${selectedOrder.razorpayPaymentId || selectedOrder.paymentId || '-'}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th style="text-align:right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <strong>${selectedOrder.planName}</strong>
              </td>
              <td style="text-align:right">${formatCurrency(selectedOrder.baseAmount || selectedOrder.amount || 0)}</td>
            </tr>

            <tr class="total-row grand-total">
              <td>Total</td>
              <td style="text-align:right">${formatCurrency(selectedOrder.totalAmount)}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <p><strong>Thank you for your business!</strong></p>
          <p style="margin-top:16px;color:#94a3b8">© ${new Date().getFullYear()} MyNotice Alert. All rights reserved.</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.print();
  };

  const renderServiceDetails = (detail: NonNullable<Order['serviceDetails']>[number]) => {
    if (!detail) return null;
    return (
      <div className="space-y-2 text-sm">
        {(detail.pan || detail.comboPan) && (
          <div className="flex items-center gap-2 text-left">
            <CreditCard className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500">PAN:</span>
            <span className="font-medium text-slate-800 uppercase">{detail.pan || detail.comboPan}</span>
          </div>
        )}
        {detail.gstin && (
          <div className="flex items-center gap-2 text-left">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500">GSTIN:</span>
            <span className="font-medium text-slate-800 uppercase">{detail.gstin}</span>
          </div>
        )}
        {detail.comboGstins && detail.comboGstins.length > 0 && (
          <div className='flex items-start gap-3'>
            <div className="flex items-center gap-2 mb-0 text-left shrink-0">
              <Building2 className="w-4 h-4 text-slate-400" />
              <span className="text-slate-500">GSTINs ({detail.comboGstins.length}):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {detail.comboGstins.map((gstin: string, gidx: number) => (
                <span key={gidx} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded border border-slate-200 uppercase">
                  {gstin}
                </span>
              ))}
            </div>
          </div>
        )}
        {detail.noticeType && (
          <div className="flex items-center gap-2 text-left">
            <span className="text-slate-500">Notice Type:</span>
            <span className={`px-2 py-0.5 text-xs font-medium rounded ${detail.noticeType === 'gst' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>
              {detail.noticeType === 'gst' ? 'GST Notice' : 'Income Tax Notice'}
            </span>
          </div>
        )}
        {detail.documentUrls && detail.documentUrls.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2 text-left">
              <span className="text-slate-500">Documents ({detail.documentUrls.length}):</span>
            </div>
            <div className="space-y-2 text-left">
              {detail.documentUrls.map((url: string, uidx: number) => {
                const fullUrl = url.startsWith('http') ? url : `${BACKEND_ORIGIN}${url}`;
                return (
                  <a
                    key={uidx}
                    href={fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-200 hover:bg-blue-50/30 transition-all group"
                  >
                    <div className="flex items-center gap-2 ">
                      <FileText className="w-3.5 h-3.5" />
                      <span className="flex-1 truncate max-w-[200px]">Document {uidx + 1}</span>
                    </div>
                    <Eye className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="p-2.5 bg-white border border-slate-200 hover:border-[#356C37] hover:text-[#356C37] text-slate-600 rounded-xl transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">User Profile</h1>
            <p className="text-sm text-slate-500">Manage customer details and transaction history</p>
          </div>
        </div>
        <button
          onClick={() => setIsDeleteModalOpen(true)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors border border-red-100 font-medium text-sm sm:text-base w-full sm:w-auto"
        >
          <Trash2 className="w-4 h-4" />
          Delete Account
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* User Profile Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-1 space-y-6"
        >
          {/* Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            {/* Header with Background */}
            <div className="relative h-32 bg-gradient-to-br from-[#356C37] via-[#2d5c2f] to-[#1e3d1f]">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2">
                <div className="w-24 h-24 bg-white rounded-2xl shadow-xl border-4 border-white flex items-center justify-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-slate-50 flex items-center justify-center">
                    <User className="w-12 h-12 text-slate-300" />
                  </div>
                  <div className="absolute inset-0 bg-[#356C37]/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <User className="w-12 h-12 text-[#356C37]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 pt-14 pb-6 flex flex-col items-center">
              <h2 className="text-xl font-bold text-slate-800 text-center">{user.fullName}</h2>
              <p className="text-sm text-slate-500 font-medium mt-1">{user.role === 'admin' ? 'Administrator' : 'Premium Customer'}</p>
              <div className="mt-3">{getStatusBadge(user.status)}</div>

              {/* Detail Items */}
              <div className="w-full mt-8 space-y-4">
                {[
                  { icon: Mail, label: 'Email Address', value: user.email, color: 'text-blue-500', bg: 'bg-blue-50' },
                  { icon: Phone, label: 'Mobile Number', value: `+91 ${user.mobile}`, color: 'text-green-500', bg: 'bg-green-50' },
                  { icon: CreditCard, label: 'PAN Card', value: user.pan.toUpperCase(), color: 'text-purple-500', bg: 'bg-purple-50' },
                  ...(user.gstin ? [{ icon: MapPin, label: 'GSTIN', value: user.gstin.toUpperCase(), color: 'text-orange-500', bg: 'bg-orange-50' }] : []),
                  { icon: Calendar, label: 'Onboarding Date', value: formatDate(user.createdAt), color: 'text-slate-500', bg: 'bg-slate-50' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 group">
                    <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110`}>
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-0.5">{item.label}</p>
                      <p className="text-sm font-semibold text-slate-700 truncate">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Premium Subscription Card */}
              <div className="w-full mt-8">
                {user.isSubscribed ? (
                  <div className="bg-[#356C37]/5 rounded-2xl border border-[#356C37]/10 p-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 text-[#356C37]/10 group-hover:text-[#356C37]/20 transition-colors">
                      <Shield className="w-16 h-16 rotate-12" />
                    </div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-[#356C37] rounded-xl flex items-center justify-center">
                          <Shield className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#356C37]">Active Subscription</p>
                          <p className="text-xs font-medium text-[#356C37]/70 uppercase">{user.subscriptionPlan || 'Default Plan'}</p>
                        </div>
                      </div>

                      {user.subscriptionExpiry && (
                        <div className="pt-3 border-t border-[#356C37]/10 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500 font-medium">Valid Until</span>
                            <span className="text-slate-800 font-bold">{formatDate(user.subscriptionExpiry)}</span>
                          </div>
                          {(() => {
                            const status = getSubscriptionStatus(user.subscriptionExpiry);
                            return (
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-500 font-medium">Lifecycle</span>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${status.bgColor} ${status.color}`}>
                                  {status.label}
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-6 text-center">
                    <div className="w-12 h-12 bg-white rounded-full border border-slate-200 flex items-center justify-center mx-auto mb-3">
                      <Shield className="w-6 h-6 text-slate-300" />
                    </div>
                    <p className="text-sm font-bold text-slate-700">No Subscription</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-[150px] mx-auto">This user has not purchased any active service plans.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats & Payments Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-5 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#356C37]" />
              Account Health
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:border-slate-200 transition-colors">
                <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Orders</p>
                <p className="text-2xl font-black text-slate-800">{orders.length}</p>
              </div>
              <div className="bg-[#356C37]/5 rounded-2xl p-4 border border-[#356C37]/10 hover:border-[#356C37]/20 transition-colors">
                <p className="text-[10px] uppercase font-bold text-[#356C37]/60 mb-1">Revenue</p>
                <p className="text-xl font-black text-[#356C37]">{formatCurrency(totalSpent)}</p>
              </div>
            </div>

            {/* Payment Methods */}
            {(() => {
              const seen = new Set<string>();
              const activeMethods = subscriptions
                .filter((s) => s.autoRenewal && s.paymentMethodId)
                .map((s) => s.paymentMethodId!)
                .filter((pm) => {
                  if (seen.has(pm._id)) return false;
                  seen.add(pm._id);
                  return true;
                });
              if (activeMethods.length === 0) return null;
              return (
                <div className="mt-6 pt-5 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Saved Methods</p>
                    <RefreshCw className="w-3.5 h-3.5 text-slate-300 animate-spin-slow" />
                  </div>
                  <div className="space-y-3">
                    {activeMethods.map((pm) => (
                      <div key={pm._id} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:bg-white hover:shadow-md transition-all cursor-default">
                        <div className="w-10 h-10 bg-white border border-slate-200 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                          {pm.methodType === 'card' ? (
                            <CreditCard className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Smartphone className="w-5 h-5 text-[#356C37]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-700 truncate">
                            {pm.methodType === 'card' ? `${pm.network || 'Card'} •••• ${pm.last4}` : pm.upiId}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium">
                            {pm.methodType === 'card' ? `Expires ${pm.expiryMonth}/${pm.expiryYear}` : 'UPI ID Enabled'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </motion.div>

        {/* Orders Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {/* Orders Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Receipt className="w-5 h-5 text-[#356C37]" />
                <h3 className="font-semibold text-slate-800">Order History</h3>
                <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full">
                  {orders.length} orders
                </span>
              </div>
              {orders.length > 0 && (
                <button
                  onClick={handleExportOrders}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              )}
            </div>

            {/* Orders List */}
            {orders.length === 0 ? (
              <div className="p-12 text-center">
                <Receipt className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-slate-500">No orders found</p>
                <p className="text-sm text-slate-400 mt-1">This user hasn't made any purchases yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {orders.map((order) => (
                  <div key={order._id} className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getPlanColor(order.planId)}`}>
                          <Receipt className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-medium text-slate-800">{order.planName}</p>
                            {order.additionalPlans && order.additionalPlans.length > 0 && (
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                                +{order.additionalPlans.length} add-on
                              </span>
                            )}
                            {(() => {
                              const sub = subscriptions.find((s) => s.orderId === order._id);
                              if (!sub) return null;
                              return sub.autoRenewal ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                  <RefreshCw className="w-3 h-3" /> Auto-Renewal On
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                                  <XCircle className="w-3 h-3" /> Auto-Renewal Off
                                </span>
                              );
                            })()}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-slate-400">
                              {order.invoiceNumber || order._id.slice(-8).toUpperCase()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-800">{formatCurrency(order.totalAmount)}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          Inclusive of all taxes
                        </p>
                        <div className="mt-2 flex items-center justify-end gap-2">
                          {getOrderStatusBadge(order.status)}
                          <button
                            onClick={() => handleViewOrder(order)}
                            className="px-3 py-1 text-xs font-medium text-[#356C37] bg-[#356C37]/10 hover:bg-[#356C37]/20 rounded-lg transition-colors"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* View Order Modal */}
      {/* View Order Modal */}
      <AnimatePresence>
        {isViewModalOpen && selectedOrder && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsViewModalOpen(false)} className="fixed inset-0 bg-black/50 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
                <div className="sticky top-0 bg-white border-b border-slate-100 p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#356C37]/10 rounded-xl flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-[#356C37]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800">Order Details</h3>
                      <p className="text-xs text-slate-500">{selectedOrder.invoiceNumber || selectedOrder._id.slice(-8).toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={handlePrintInvoice} className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Print Invoice">
                      <Printer className="w-4 h-4 text-slate-600" />
                    </button>
                    <button onClick={() => setIsViewModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                      <X className="w-5 h-5 text-slate-400" />
                    </button>
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  <div className="flex items-center justify-between bg-slate-50 rounded-xl p-4">
                    <span className="text-sm text-slate-500">Order Status</span>
                    {getOrderStatusBadge(selectedOrder.status)}
                  </div>
                  <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                    <div className="bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-2">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Customer Information</h4>
                    </div>
                    <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">Name</p>
                          <p className="text-sm font-semibold text-slate-800 truncate">{selectedOrder.fullName || user?.fullName || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                          <Mail className="w-4 h-4 text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">Email</p>
                          <p className="text-sm font-semibold text-slate-800 truncate break-all">{selectedOrder.email || user?.email || '-'}</p>
                        </div>
                      </div>

                      {(selectedOrder.mobile || user?.mobile) && (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">Mobile</p>
                            <p className="text-sm font-semibold text-slate-800 truncate">+91 {selectedOrder.mobile || user?.mobile}</p>
                          </div>
                        </div>
                      )}

                      {(selectedOrder.pan || user?.pan) && (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                            <CreditCard className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">PAN</p>
                            <p className="text-sm font-semibold text-slate-800 truncate uppercase tracking-wider">{selectedOrder.pan || user?.pan}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3 text-left">Plan Details</h4>
                    <div className="space-y-3">
                      {/* Primary Plan */}
                      <div className="bg-white rounded-lg p-3 border border-slate-200">
                        <div className="flex items-start justify-between gap-3 text-left">
                          <div className="flex items-start gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getPlanColor(selectedOrder.planId)}`}>
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                              <p className="font-semibold text-slate-800">{selectedOrder.planName}</p>
                              <p className="text-xs text-slate-400 capitalize">{selectedOrder.planPeriod || 'year'}</p>
                              <p className="text-sm font-medium text-[#356C37] mt-0.5">{formatCurrency(selectedOrder.baseAmount || selectedOrder.amount || 0)}</p>
                            </div>
                          </div>
                          <span className="px-2 py-1 bg-[#356C37]/10 text-[#356C37] text-xs font-medium rounded-full">Primary</span>
                        </div>
                        {selectedOrder.serviceDetails?.find(d => d.planId === selectedOrder.planId) && (
                          <div className="mt-3 pt-3 border-t border-slate-100">
                            {renderServiceDetails(selectedOrder.serviceDetails.find(d => d.planId === selectedOrder.planId)!)}
                          </div>
                        )}
                      </div>

                      {/* Additional Plans */}
                      {selectedOrder.additionalPlans?.map((planId, idx) => {
                        const planDetail = selectedOrder.serviceDetails?.find(d => d.planId === planId);
                        const planName = getPlanName(planId);
                        const planPrice = getPlanPrice(planId);
                        const planPeriod = getPlanPeriod(planId);

                        return (
                          <div key={idx} className="bg-white rounded-lg p-3 border border-slate-200">
                            <div className="flex items-start justify-between gap-3 text-left">
                              <div className="flex items-start gap-3">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getPlanColor(planId)}`}>
                                  <Building2 className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                  <p className="font-semibold text-slate-800">{planName}</p>
                                  <p className="text-xs text-slate-400 capitalize">{planPeriod}</p>
                                  <p className="text-sm font-medium text-[#356C37] mt-0.5">{formatCurrency(planPrice)}</p>
                                </div>
                              </div>
                              <span className="px-2 py-1 bg-slate-100 text-slate-600 text-xs font-medium rounded-full">Add-on</span>
                            </div>
                            {planDetail && (
                              <div className="mt-3 pt-3 border-t border-slate-100">
                                {renderServiceDetails(planDetail)}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Summary Display */}
                      <div className="mt-6 pt-4 border-t-2 border-dashed border-slate-200">
                        <div className="space-y-1.5 px-1">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">Subtotal</span>
                            <span className="text-slate-800 font-semibold">{formatCurrency((selectedOrder.baseAmount || selectedOrder.amount || 0) + (selectedOrder.extraGstinAmount || 0))}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">GST (18%)</span>
                            <span className="text-slate-800 font-semibold">{formatCurrency(selectedOrder.gstAmount || 0)}</span>
                          </div>
                          <div className="flex justify-between items-center pt-3 mt-1.5 border-t border-slate-200">
                            <span className="text-base font-bold text-slate-900">Total Paid</span>
                            <span className="text-lg font-black text-[#356C37]">{formatCurrency(selectedOrder.totalAmount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <>
          <div
            onClick={() => setIsDeleteModalOpen(false)}
            className="fixed inset-0 bg-black/50 z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 flex items-center justify-center z-50 p-4"
          >
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
              <div className="text-center">
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-7 h-7 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Delete User?</h3>
                <p className="text-slate-500 mb-6">
                  Are you sure you want to delete <strong>{user.fullName}</strong>? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setIsDeleteModalOpen(false)}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isDeleting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
}
