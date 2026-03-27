import { useEffect, useState } from 'react';
import { useScrollLock } from '../../hooks/useScrollLock';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  Calendar,
  Download,
  Shield,
  User,
  Eye,
  Trash2,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import * as adminService from '../../services/admin.service';
import CustomDropdown from '../../components/CustomDropdown';
import AdminTable, { Column } from '../../components/admin/AdminTable';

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

export default function UsersPage() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('all');
  const [expiryFilter, setExpiryFilter] = useState('all');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserData | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useScrollLock(isDeleteModalOpen);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, searchQuery, filterStatus, expiryFilter]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const response = await adminService.getUsers({
        page: currentPage,
        limit: 10,
        search: searchQuery,
        status: filterStatus === 'all' ? undefined : filterStatus,
        expiryFilter: expiryFilter === 'all' ? undefined : expiryFilter,
      }) as any;
      setUsers(response?.users || []);
      setTotalPages(response?.pagination?.pages || 1);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
      setTotalPages(1);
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

  const getExpiryColor = (expiryDate: string) => {
    if (!expiryDate) return 'text-slate-400';
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'text-red-600 font-medium';
    if (diffDays <= 30) return 'text-amber-600 font-medium';
    return 'text-slate-500';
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

  const handleExport = () => {
    if (!users || users.length === 0) return;
    const csv = [
      ['Name', 'Email', 'Mobile', 'PAN', 'Status', 'Subscribed', 'Joined'].join(','),
      ...users.map((u) =>
        [
          u.fullName,
          u.email,
          u.mobile,
          u.pan,
          u.status,
          u.isSubscribed ? 'Yes' : 'No',
          formatDate(u.createdAt),
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleDeleteClick = (user: UserData) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    try {
      setIsDeleting(true);
      await adminService.deleteUser(userToDelete._id);
      setIsDeleteModalOpen(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert('Failed to delete user. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Column definitions for AdminTable ────────────────────────────────────
  const columns: Column<UserData>[] = [
    {
      key: 'user',
      header: 'User',
      minWidth: 200,
      render: (user) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#356C37]/10 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-[#356C37]" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-slate-800 truncate">{user.fullName}</p>
            {user.isSubscribed && (
              <span className="inline-flex items-center gap-1 text-xs text-[#356C37]">
                <Shield className="w-3 h-3" />
                Subscribed
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      minWidth: 220,
      render: (user) => (
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-sm text-slate-600">
            <Mail className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate max-w-[180px]">{user.email}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            +91 {user.mobile}
          </div>
        </div>
      ),
    },
    {
      key: 'pan',
      header: 'PAN / GSTIN',
      minWidth: 140,
      render: (user) => (
        <div>
          <span className="font-mono text-sm text-slate-700 uppercase">{user.pan}</span>
          {user.gstin && (
            <p className="text-xs text-slate-400 mt-0.5">GST: {user.gstin}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (user) => getStatusBadge(user.status),
    },
    {
      key: 'subscription',
      header: 'Subscription',
      minWidth: 160,
      render: (user) =>
        user.isSubscribed ? (
          <div>
            <span className="inline-flex items-center gap-1 text-xs text-[#356C37] font-medium">
              <Shield className="w-3 h-3" />
              {user.subscriptionPlan || 'Active'}
            </span>
            {user.subscriptionExpiry && (
              <p className={`text-xs mt-0.5 ${getExpiryColor(user.subscriptionExpiry)}`}>
                Exp: {formatDate(user.subscriptionExpiry)}
              </p>
            )}
          </div>
        ) : (
          <span className="text-xs text-slate-400">No subscription</span>
        ),
    },
    {
      key: 'joined',
      header: 'Joined',
      render: (user) => (
        <div className="flex items-center gap-1.5 text-sm text-slate-500 whitespace-nowrap">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {formatDate(user.createdAt)}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (user) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate(`/admin/users/${user._id}`)}
            className="p-2 hover:bg-blue-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors"
            title="View User"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDeleteClick(user)}
            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
            title="Delete User"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Users</h1>
          <p className="text-slate-500 mt-0.5">Manage and view all registered users</p>
        </div>
        <button
          onClick={handleExport}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by name, email, or PAN..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#356C37]/20 focus:border-[#356C37] text-sm"
          />
        </div>

        {/* Status filter */}
        <CustomDropdown
          value={filterStatus}
          onChange={setFilterStatus}
          icon={<Filter className="w-4 h-4" />}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'active', label: 'Active', icon: <CheckCircle2 className="w-4 h-4 text-green-500" /> },
            { value: 'inactive', label: 'Inactive', icon: <XCircle className="w-4 h-4 text-red-400" /> },
          ]}
          className="w-full sm:w-[160px]"
        />

        {/* Expiry filter */}
        <CustomDropdown
          value={expiryFilter}
          onChange={setExpiryFilter}
          icon={<Calendar className="w-4 h-4" />}
          options={[
            { value: 'all', label: 'All Subscriptions' },
            { value: 'active', label: 'Active Subscriptions', icon: <Shield className="w-4 h-4 text-[#356C37]" /> },
            { value: 'expiring30', label: 'Expiring in 30 Days', icon: <AlertTriangle className="w-4 h-4 text-amber-500" /> },
            { value: 'expired', label: 'Expired', icon: <AlertCircle className="w-4 h-4 text-red-500" /> },
          ]}
          className="w-full sm:w-[220px]"
        />
      </div>

      {/* Table */}
      <AdminTable
        columns={columns}
        data={users}
        rowKey={(u) => u._id}
        isLoading={isLoading}
        emptyIcon={<Users className="w-12 h-12 text-slate-300" />}
        emptyText="No users found"
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && userToDelete && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDeleteModalOpen(false)}
              className="fixed inset-0 bg-black/50 z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4"
            >
              <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
                <div className="text-center">
                  <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-7 h-7 text-red-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Delete User?</h3>
                  <p className="text-slate-500 mb-6">
                    Are you sure you want to delete <strong>{userToDelete.fullName}</strong>? This action cannot be undone.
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
                      onClick={handleDeleteConfirm}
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
      </AnimatePresence>
    </div>
  );
}
