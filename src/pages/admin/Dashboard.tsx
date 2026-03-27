import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Receipt,
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  MoreHorizontal,
  CheckCircle2,
  Clock,
  AlertCircle,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';
import * as adminService from '../../services/admin.service';

interface Stats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  todayRevenue: number;
  userGrowth: number;
  orderGrowth: number;
  revenueGrowth: number;
}

interface RecentOrder {
  _id: string;
  userName: string;
  planName: string;
  amount: number;
  status: string;
  createdAt: string;
}

const statCards = [
  { key: 'totalUsers', label: 'Total Users', icon: Users, color: 'bg-blue-500', prefix: '', growthKey: 'userGrowth' },
  { key: 'totalOrders', label: 'Total Orders', icon: Receipt, color: 'bg-purple-500', prefix: '', growthKey: 'orderGrowth' },
  { key: 'totalRevenue', label: 'Total Revenue', icon: IndianRupee, color: 'bg-[#356C37]', prefix: '₹', growthKey: 'revenueGrowth' },
  { key: 'todayRevenue', label: "Today's Revenue", icon: TrendingUp, color: 'bg-[#FFAC33]', prefix: '₹', growthKey: 'revenueGrowth' },
];

const expiringCard = { key: 'expiringIn30Days', label: 'Expiring in 30 Days', icon: AlertTriangle, color: 'bg-amber-500', prefix: '' };

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    userGrowth: 0,
    orderGrowth: 0,
    revenueGrowth: 0,
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [expiringUsers, setExpiringUsers] = useState({ expiringIn30Days: 0, expired: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [statsData, ordersData, expiringData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getRecentOrders(),
        adminService.getExpiringUsersCount(),
      ]);
      setStats(statsData || {
        totalUsers: 0,
        totalOrders: 0,
        totalRevenue: 0,
        todayRevenue: 0,
        userGrowth: 0,
        orderGrowth: 0,
        revenueGrowth: 0,
      });
      setRecentOrders(ordersData || []);
      setExpiringUsers(expiringData || { expiringIn30Days: 0, expired: 0 });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount === undefined || amount === null) return '₹0';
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
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Calendar className="w-4 h-4" />
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, index) => (
          <motion.div
            key={card.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{
              y: -6,
              boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
              borderColor: 'rgba(53, 108, 55, 0.1)'
            }}
            whileTap={{ scale: 0.98 }}
            transition={{
              delay: index * 0.1,
              duration: 0.1,
              ease: "easeOut"
            }}
            className="bg-white rounded-2xl border border-slate-200 p-5 cursor-default transition-colors duration-300"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1">{card.label}</p>
                <h3 className="text-2xl font-bold text-slate-800">
                  {isLoading ? (
                    <div className="h-8 w-24 bg-slate-100 rounded animate-pulse" />
                  ) : (
                    `${card.prefix}${(stats as any)[card.key]?.toLocaleString('en-IN') || 0}`
                  )}
                </h3>
              </div>
              <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center text-white`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              {(() => {
                const growthKey = card.growthKey || `${card.key.replace('total', '').replace('todayR', 'r').toLowerCase()}Growth`;
                const growthValue = (stats as any)[growthKey] || 0;
                const isPositive = growthValue >= 0;
                return (
                  <>
                    <span className={`flex items-center text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                      {isPositive ? (
                        <ArrowUpRight className="w-3 h-3 mr-0.5" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 mr-0.5" />
                      )}
                      {isPositive ? '+' : ''}{growthValue}%
                    </span>
                    <span className="text-xs text-slate-400">vs last month</span>
                  </>
                );
              })()}
            </div>
          </motion.div>
        ))}

        {/* Expiring Users Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{
            y: -6,
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05)',
            borderColor: 'rgba(53, 108, 55, 0.1)'
          }}
          whileTap={{ scale: 0.98 }}
          transition={{
            delay: 0.4,
            duration: 0.3,
            ease: "easeOut"
          }}
          className="bg-white rounded-2xl border border-slate-200 p-5 transition-colors duration-300"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500 mb-1">Expiring (30d)</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {isLoading ? (
                  <div className="h-8 w-24 bg-slate-100 rounded animate-pulse" />
                ) : (
                  expiringUsers.expiringIn30Days || 0
                )}
              </h3>
            </div>
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <a href="/admin/users?expiryFilter=expiring30" className="text-xs text-[#356C37] hover:underline font-medium">
              View Users →
            </a>
          </div>
        </motion.div>
      </div>

      {/* Recent Orders & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-white rounded-2xl border border-slate-200"
        >
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Recent Orders</h2>
            <a href="/admin/orders" className="text-sm text-[#356C37] hover:underline">
              View All
            </a>
          </div>
          <div className="divide-y divide-slate-100">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <div key={i} className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-full animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
                    <div className="h-3 w-24 bg-slate-100 rounded animate-pulse" />
                  </div>
                  <div className="h-4 w-20 bg-slate-100 rounded animate-pulse" />
                </div>
              ))
            ) : recentOrders.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <Receipt className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>No orders yet</p>
              </div>
            ) : (
              recentOrders.slice(0, 5).map((order) => (
                <div key={order._id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 bg-[#356C37]/10 rounded-full flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-[#356C37]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">{order.userName}</p>
                    <p className="text-sm text-slate-500">{order.planName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-800">{formatCurrency(order.amount)}</p>
                    <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusClass(order.status)}`}>
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-4"
        >
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="font-semibold text-slate-800 mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <a
                href="/admin/users"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group bg-slate-50"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">Manage Users</p>
                  <p className="text-xs text-slate-500">View and edit user accounts</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
              </a>
              <a
                href="/admin/orders"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group bg-slate-50"
              >
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                  <Receipt className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">View Orders</p>
                  <p className="text-xs text-slate-500">Check all transactions</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all" />
              </a>
            </div>
          </div>

          {/* System Status */}
          {/* <div className="bg-gradient-to-br from-[#356C37] to-[#2d5c2f] rounded-2xl p-5 text-white">
            <h3 className="font-semibold mb-3">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-white/80 text-sm">API Status</span>
                <span className="flex items-center gap-1.5 text-sm">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Operational
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80 text-sm">Database</span>
                <span className="flex items-center gap-1.5 text-sm">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Connected
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80 text-sm">Last Backup</span>
                <span className="text-sm">2 hours ago</span>
              </div>
            </div>
          </div> */}
        </motion.div>
      </div>
    </div>
  );
}
