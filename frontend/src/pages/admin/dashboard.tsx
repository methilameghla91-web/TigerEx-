import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import {
  ChartBarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ShieldCheckIcon,
  CogIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

// Super Admin Dashboard Component
const SuperAdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalUsers: 1250000,
    activeUsers: 850000,
    totalVolume: 2500000000,
    totalTrades: 15000000,
    totalRevenue: 125000000,
    pendingKYC: 5420,
    systemHealth: 99.9,
    activeSupport: 45
  });

  const [recentActivities, setRecentActivities] = useState([
    {
      id: 1,
      type: 'user_registration',
      message: 'New user registered: user@example.com',
      timestamp: '2 minutes ago',
      status: 'success'
    },
    {
      id: 2,
      type: 'large_trade',
      message: 'Large trade executed: $2.5M BTC/USDT',
      timestamp: '5 minutes ago',
      status: 'info'
    },
    {
      id: 3,
      type: 'security_alert',
      message: 'Suspicious login attempt blocked',
      timestamp: '8 minutes ago',
      status: 'warning'
    },
    {
      id: 4,
      type: 'system_update',
      message: 'Trading engine updated successfully',
      timestamp: '15 minutes ago',
      status: 'success'
    }
  ]);

  const [topTradingPairs, setTopTradingPairs] = useState([
    { pair: 'BTC/USDT', volume: '$1.2B', change: '+2.45%', trades: 125000 },
    { pair: 'ETH/USDT', volume: '$850M', change: '+1.85%', trades: 98000 },
    { pair: 'BNB/USDT', volume: '$420M', change: '-0.75%', trades: 65000 },
    { pair: 'ADA/USDT', volume: '$280M', change: '+3.20%', trades: 45000 },
    { pair: 'SOL/USDT', volume: '$195M', change: '+4.15%', trades: 32000 }
  ]);

  const [systemAlerts, setSystemAlerts] = useState([
    {
      id: 1,
      type: 'critical',
      title: 'High CPU Usage',
      message: 'Trading engine CPU usage at 85%',
      timestamp: '5 minutes ago'
    },
    {
      id: 2,
      type: 'warning',
      title: 'KYC Queue Full',
      message: '5000+ pending KYC verifications',
      timestamp: '10 minutes ago'
    },
    {
      id: 3,
      type: 'info',
      title: 'Scheduled Maintenance',
      message: 'Database maintenance in 2 hours',
      timestamp: '1 hour ago'
    }
  ]);

  const adminRoles = [
    {
      role: 'Super Admin',
      count: 5,
      permissions: 'Full System Access',
      status: 'active'
    },
    {
      role: 'KYC Admin',
      count: 25,
      permissions: 'User Verification',
      status: 'active'
    },
    {
      role: 'Customer Support',
      count: 150,
      permissions: 'User Support',
      status: 'active'
    },
    {
      role: 'P2P Manager',
      count: 12,
      permissions: 'P2P Trading Management',
      status: 'active'
    },
    {
      role: 'Affiliate Manager',
      count: 8,
      permissions: 'Partner Management',
      status: 'active'
    },
    {
      role: 'Technical Team',
      count: 35,
      permissions: 'System Maintenance',
      status: 'active'
    },
    {
      role: 'Compliance Officer',
      count: 15,
      permissions: 'Regulatory Compliance',
      status: 'active'
    },
    {
      role: 'Risk Manager',
      count: 10,
      permissions: 'Risk Assessment',
      status: 'active'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <ExclamationTriangleIcon className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'border-red-500 bg-red-50';
      case 'warning':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-blue-500 bg-blue-50';
    }
  };

  return (
    <>
      <Head>
        <title>Super Admin Dashboard - TigerEx</title>
        <meta name="description" content="TigerEx Super Admin Dashboard" />
      </Head>

      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
                <p className="text-gray-600">Complete system overview and management</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">System Online</span>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Emergency Stop
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <ArrowUpIcon className="w-4 h-4 mr-1" />
                    +12.5% from last month
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <UsersIcon className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">24h Volume</p>
                  <p className="text-2xl font-bold text-gray-900">${(stats.totalVolume / 1000000000).toFixed(1)}B</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <ArrowUpIcon className="w-4 h-4 mr-1" />
                    +8.2% from yesterday
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CurrencyDollarIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Trades</p>
                  <p className="text-2xl font-bold text-gray-900">{(stats.totalTrades / 1000000).toFixed(1)}M</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <ArrowUpIcon className="w-4 h-4 mr-1" />
                    +15.3% from last week
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <ChartBarIcon className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">System Health</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.systemHealth}%</p>
                  <p className="text-sm text-green-600 flex items-center">
                    <CheckCircleIcon className="w-4 h-4 mr-1" />
                    All systems operational
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <ShieldCheckIcon className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* System Alerts */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">System Alerts</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm">View All</button>
              </div>
              <div className="space-y-3">
                {systemAlerts.map((alert) => (
                  <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${getAlertColor(alert.type)}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{alert.title}</p>
                        <p className="text-sm text-gray-600">{alert.message}</p>
                        <p className="text-xs text-gray-500 mt-1">{alert.timestamp}</p>
                      </div>
                      <button className="text-gray-400 hover:text-gray-600">
                        <XCircleIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Top Trading Pairs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Top Trading Pairs</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm">View All</button>
              </div>
              <div className="space-y-3">
                {topTradingPairs.map((pair, index) => (
                  <div key={pair.pair} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{pair.pair}</p>
                      <p className="text-sm text-gray-600">{pair.trades.toLocaleString()} trades</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">{pair.volume}</p>
                      <p className={`text-sm ${pair.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                        {pair.change}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recent Activities */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl p-6 shadow-sm border"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm">View All</button>
              </div>
              <div className="space-y-3">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg">
                    {getStatusIcon(activity.status)}
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">{activity.message}</p>
                      <p className="text-xs text-gray-500">{activity.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Admin Roles Management */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-6 shadow-sm border"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Admin Roles Management</h3>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Add New Role
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Role</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Count</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Permissions</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adminRoles.map((role, index) => (
                    <tr key={role.role} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium text-gray-900">{role.role}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {role.count}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{role.permissions}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                          {role.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <button className="p-1 text-gray-400 hover:text-blue-600">
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-green-600">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-red-600">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <button className="p-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <CogIcon className="w-6 h-6 mx-auto mb-2" />
              System Settings
            </button>
            <button className="p-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <UsersIcon className="w-6 h-6 mx-auto mb-2" />
              User Management
            </button>
            <button className="p-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              <ChartBarIcon className="w-6 h-6 mx-auto mb-2" />
              Trading Analytics
            </button>
            <button className="p-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              <ShieldCheckIcon className="w-6 h-6 mx-auto mb-2" />
              Security Center
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SuperAdminDashboard;