import { useEffect, useState } from 'react';
import { useScrollLock } from '../../hooks/useScrollLock';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Receipt,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  Download,
  IndianRupee,
  FileText,
  Eye,
  X,
  User,
  Mail,
  Phone,
  CreditCard,
  Building2,
  Edit3,
  Printer,
} from 'lucide-react';
import * as adminService from '../../services/admin.service';
import config from '../../config/env.config';
import CustomDropdown from '../../components/CustomDropdown';
import AdminTable, { Column } from '../../components/admin/AdminTable';

// Backend origin derived from VITE_API_URL (e.g. "http://localhost:3055/api" → "http://localhost:3055")
const BACKEND_ORIGIN = config.apiUrl.replace(/\/api$/, '');

interface Order {
  _id: string;
  userId: {
    _id: string;
    fullName: string;
    email: string;
    mobile?: string;
    pan?: string;
  };
  fullName?: string;
  email?: string;
  mobile?: string;
  pan?: string;
  gstin?: string;
  planId: string;
  planName: string;
  planPrice: number;
  planOriginalPrice?: number;
  planPeriod?: string;
  baseAmount: number;
  amount?: number;
  gstAmount: number;
  totalAmount: number;
  extraGstinCount?: number;
  extraGstinAmount?: number;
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

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    failedOrders: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [orderToUpdate, setOrderToUpdate] = useState<Order | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchOrderStats();
  }, []);


  useScrollLock(isViewModalOpen || isStatusModalOpen);

  useEffect(() => {
    fetchOrders();
  }, [currentPage, searchQuery, filterStatus]);

  const fetchOrderStats = async () => {
    try {
      const statsResponse = await adminService.getOrderStats() as any;
      setStats(statsResponse || {
        totalRevenue: 0,
        totalOrders: 0,
        completedOrders: 0,
        pendingOrders: 0,
        failedOrders: 0,
      });
    } catch (error) {
      console.error('Failed to fetch order stats:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const response = await adminService.getOrders({
        page: currentPage,
        limit: 10,
        search: searchQuery,
        status: filterStatus === 'all' ? undefined : filterStatus,
      }) as any;
      setOrders(response?.orders || []);
      setTotalPages(response?.pagination?.pages || 1);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setOrders([]);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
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

  const handleExport = () => {
    if (!orders || orders.length === 0) return;
    const csv = [
      ['Invoice', 'Customer', 'Plan', 'Amount', 'Extra GSTINs', 'Extra GSTIN Amount', 'Total', 'Status', 'Date'].join(','),
      ...orders.map(o => [
        o.invoiceNumber || '-',
        o.userId?.fullName || '-',
        o.planName || '-',
        (o.baseAmount || o.amount) || 0,
        o.extraGstinCount || 0,
        o.extraGstinAmount || 0,
        o.totalAmount || 0,
        o.status || '-',
        formatDate(o.createdAt)
      ].join(','))
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleView = (order: Order) => {
    setSelectedOrder(order);
    setIsViewModalOpen(true);
  };

  const handleUpdateStatusClick = (order: Order) => {
    setOrderToUpdate(order);
    setNewStatus(order.status);
    setIsStatusModalOpen(true);
  };

  const handleStatusUpdate = async () => {
    if (!orderToUpdate || !newStatus) return;
    try {
      setIsUpdating(true);
      await adminService.updateOrderStatus(orderToUpdate._id, newStatus);
      setIsStatusModalOpen(false);
      setOrderToUpdate(null);
      fetchOrders();
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update status. Please try again.');
    } finally {
      setIsUpdating(false);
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
            <p style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">${selectedOrder.userId?.fullName || 'N/A'}</p>
            <p style="color: #64748b; font-size: 13px;">${selectedOrder.userId?.email || '-'}</p>
          </div>

          <div class="section">
            <div class="section-title">Invoice Details</div>
            <p style="font-size: 13px; margin-bottom: 4px;"><span style="color: #64748b;">Invoice:</span> ${selectedOrder.invoiceNumber || selectedOrder._id.slice(-8).toUpperCase()}</p>
            <p style="font-size: 13px; margin-bottom: 4px;"><span style="color: #64748b;">Date:</span> ${formatDate(selectedOrder.createdAt)}</p>
            <p style="font-size: 13px;"><span style="color: #64748b;">Payment ID:</span> ${selectedOrder.paymentId || '-'}</p>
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

  const renderServiceDetails = (detail: Order['serviceDetails'][0]) => {
    if (!detail) return null;
    return (
      <div className="space-y-2 text-sm">
        {(detail.pan || detail.comboPan) && (
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500">PAN:</span>
            <span className="font-medium text-slate-800 uppercase">{detail.pan || detail.comboPan}</span>
          </div>
        )}
        {detail.gstin && (
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span className="text-slate-500">GSTIN:</span>
            <span className="font-medium text-slate-800 uppercase">{detail.gstin}</span>
          </div>
        )}
        {detail.comboGstins && detail.comboGstins.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Building2 className="w-4 h-4 text-slate-400" />
              <span className="text-slate-500">GSTINs ({detail.comboGstins.length}):</span>
            </div>
            <div className="flex flex-wrap gap-1.5 ml-6">
              {detail.comboGstins.map((gstin, gidx) => (
                <span key={gidx} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded border border-slate-200 uppercase">
                  {gstin}
                </span>
              ))}
            </div>
          </div>
        )}
        {detail.noticeType && (
          <div className="flex items-center gap-2">
            {/* <FileText className="w-4 h-4 text-slate-400" /> */}
            <span className="text-slate-500">Notice Type:</span>
            <span className={`px-2 py-0.5 text-xs font-medium rounded ${detail.noticeType === 'gst' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>
              {detail.noticeType === 'gst' ? 'GST Notice' : 'Income Tax Notice'}
            </span>
          </div>
        )}
        {detail.documentUrls && detail.documentUrls.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              {/* <FileText className="w-4 h-4 text-slate-400" /> */}
              <span className="text-slate-500">Documents ({detail.documentUrls.length}):</span>
            </div>
            <div className="space-y-2">
              {detail.documentUrls.map((url, uidx) => {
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

  const columns: Column<Order>[] = [
    {
      key: 'invoice',
      header: 'Invoice',
      minWidth: 150,
      render: (order) => (
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400" />
            <span className="font-mono text-sm text-slate-600">
              {order.invoiceNumber || order._id.slice(-8).toUpperCase()}
            </span>
          </div>
          {order.paymentId && (
            <p className="text-xs text-slate-400 mt-1">{order.paymentId}</p>
          )}
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      minWidth: 200,
      render: (order) => (
        <div>
          <p className="font-medium text-slate-800">{order.userId?.fullName || 'N/A'}</p>
          <p className="text-sm text-slate-500">{order.userId?.email}</p>
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      minWidth: 180,
      render: (order) => (
        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getPlanColor(order.planId)}`}>
          {order.planName}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      minWidth: 140,
      render: (order) => (
        <div>
          <p className="font-medium text-slate-800">{formatCurrency(order.totalAmount || 0)}</p>
          <p className="text-xs text-slate-400">Inclusive of all taxes</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (order) => getStatusBadge(order.status),
    },
    {
      key: 'date',
      header: 'Date',
      render: (order) => (
        <div className="flex items-center gap-1.5 text-sm text-slate-500 whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(order.createdAt)}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (order) => (
        <div className="flex items-center gap-1">
          <button onClick={() => handleView(order)} className="p-2 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition-colors" title="View Order">
            <Eye className="w-4 h-4 text-slate-400" />
          </button>
          <button onClick={() => handleUpdateStatusClick(order)} className="p-2 hover:bg-amber-50 hover:text-amber-600 rounded-lg transition-colors" title="Update Status">
            <Edit3 className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Orders</h1>
            <p className="text-slate-500 mt-1">View and manage all transactions</p>
          </div>
          <button onClick={handleExport} className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500 mb-1">Total Revenue</p>
            <p className="text-2xl font-bold text-slate-800">
              {isLoading ? <div className="h-8 w-24 bg-slate-100 rounded animate-pulse" /> : formatCurrency(stats.totalRevenue)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500 mb-1">Total Orders</p>
            <p className="text-2xl font-bold text-slate-800">
              {isLoading ? <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" /> : stats.totalOrders}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-sm text-slate-500 mb-1">Completed</p>
            <p className="text-2xl font-bold text-[#356C37]">
              {isLoading ? <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" /> : stats.completedOrders}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer, invoice, payment ID..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] text-sm"
            />
          </div>
          <CustomDropdown
            value={filterStatus}
            onChange={(val) => { setFilterStatus(val); setCurrentPage(1); }}
            icon={<Filter className="w-4 h-4" />}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'paid', label: 'Paid', icon: <CheckCircle2 className="w-4 h-4 text-green-500" /> },
              { value: 'pending', label: 'Pending', icon: <Clock className="w-4 h-4 text-yellow-500" /> },
              { value: 'failed', label: 'Failed', icon: <XCircle className="w-4 h-4 text-red-500" /> },
            ]}
            className="w-full sm:w-[180px]"
          />
        </div>

        <AdminTable
          columns={columns}
          data={orders}
          rowKey={(o) => o._id}
          isLoading={isLoading}
          emptyIcon={<Receipt className="w-12 h-12 text-slate-300" />}
          emptyText="No orders found"
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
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
                    {getStatusBadge(selectedOrder.status)}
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
                          <p className="text-sm font-semibold text-slate-800 truncate">{selectedOrder.fullName || selectedOrder.userId?.fullName || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                          <Mail className="w-4 h-4 text-slate-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">Email</p>
                          <p className="text-sm font-semibold text-slate-800 truncate break-all">{selectedOrder.email || selectedOrder.userId?.email || '-'}</p>
                        </div>
                      </div>

                      {(selectedOrder.mobile || selectedOrder.userId?.mobile) && (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                            <Phone className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">Mobile</p>
                            <p className="text-sm font-semibold text-slate-800 truncate">+91 {selectedOrder.mobile || selectedOrder.userId?.mobile}</p>
                          </div>
                        </div>
                      )}

                      {(selectedOrder.pan || selectedOrder.userId?.pan) && (
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center flex-shrink-0">
                            <CreditCard className="w-4 h-4 text-slate-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 uppercase font-bold leading-tight">PAN</p>
                            <p className="text-sm font-semibold text-slate-800 truncate uppercase tracking-wider">{selectedOrder.pan || selectedOrder.userId?.pan}</p>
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

      {/* Update Status Modal */}
      <AnimatePresence>
        {isStatusModalOpen && orderToUpdate && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsStatusModalOpen(false)} className="fixed inset-0 bg-black/50 z-50" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
                <h3 className="text-xl font-bold text-slate-800 mb-4">Update Status</h3>
                <div className="space-y-3">
                  {['paid', 'pending', 'failed'].map((status) => (
                    <button key={status} onClick={() => setNewStatus(status)} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${newStatus === status ? 'border-[#356C37] bg-[#356C37]/5 text-[#356C37]' : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                      <span className="capitalize">{status}</span>
                      {newStatus === status && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  ))}
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setIsStatusModalOpen(false)} className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition-colors">Cancel</button>
                  <button onClick={handleStatusUpdate} disabled={isUpdating} className="flex-1 px-4 py-2.5 bg-[#356C37] hover:bg-[#2d5c2f] text-white rounded-xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                    {isUpdating && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                    Update
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
