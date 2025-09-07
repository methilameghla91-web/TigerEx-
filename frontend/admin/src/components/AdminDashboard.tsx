'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChartBarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  DocumentArrowDownIcon,
  Cog6ToothIcon,
  BellIcon,
  ShieldCheckIcon,
  ServerIcon,
  CpuChipIcon,
  CircleStackIcon
} from '@heroicons/react/24/outline';
import {
  ChartBarIcon as ChartBarIconSolid,
  UsersIcon as UsersIconSolid,
  CurrencyDollarIcon as CurrencyDollarIconSolid,
  ExclamationTriangleIcon as ExclamationTriangleIconSolid
} from '@heroicons/react/24/solid';
import { useAdminStore } from '../store/adminStore';
import { formatNumber, formatPrice, formatPercentage, formatDate } from '../utils/formatters';
import { StatCard } from './StatCard';
import { UserManagement } from './UserManagement';
import { TradingPairManagement } from './TradingPairManagement';
import { SystemMonitoring } from './SystemMonitoring';
import { CompliancePanel } from './CompliancePanel';
import { ReportsPanel } from './ReportsPanel';
import { SettingsPanel } from './SettingsPanel';
import { AlertsPanel } from './AlertsPanel';
import { RealTimeChart } from './RealTimeChart';
import { ActivityFeed } from './ActivityFeed';
import { QuickActions } from './QuickActions';
import { toast } from 'react-hot-toast';
import clsx from 'clsx';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalTrades: number;
  dailyVolume: number;
  totalPairs: number;
  pendingKyc: number;
  supportTickets: number;
  systemHealth: Record<string, string>;
}

interface RecentActivity {
  id: string;
  type: 'user_registration' | 'trades_executed' | 'security_alert' | 'system_update';
  description: string;
  count: number;
  timestamp: string;
  severity: 'info' | 'warning' | 'error' | 'success';
}

interface SystemAlert {
  id: string;
  type: 'maintenance' | 'security' | 'performance' | 'compliance';
  message: string;
  severity: 'info' | 'warning' | 'error';
  timestamp: string;
  acknowledged: boolean;
}

export const AdminDashboard: React.FC = () => {
  // State management
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'trading' | 'monitoring' | 'compliance' | 'reports' | 'settings'>('overview');
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [systemAlerts, setSystemAlerts] = useState<SystemAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  // Admin store
  const {
    currentUser,
    permissions,
    isAuthenticated,
    fetchDashboardData,
    updateSystemSettings
  } = useAdminStore();

  // Fetch dashboard data
  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Mock API call - replace with actual API
      const mockStats: DashboardStats = {
        totalUsers: 125000 + Math.floor(Math.random() * 1000),
        activeUsers: 45000 + Math.floor(Math.random() * 500),
        totalTrades: 2500000 + Math.floor(Math.random() * 10000),
        dailyVolume: 125000000 + Math.random() * 10000000,
        totalPairs: 5000,
        pendingKyc: 150 + Math.floor(Math.random() * 50),
        supportTickets: 25 + Math.floor(Math.random() * 10),
        systemHealth: {
          api_gateway: Math.random() > 0.1 ? 'healthy' : 'warning',
          trading_engine: Math.random() > 0.05 ? 'healthy' : 'error',
          matching_engine: 'healthy',
          database: Math.random() > 0.1 ? 'healthy' : 'warning',
          redis: 'healthy',
          risk_management: 'healthy'
        }
      };

      const mockActivities: RecentActivity[] = [
        {
          id: '1',
          type: 'user_registration',
          description: `${1250 + Math.floor(Math.random() * 100)} new users registered today`,
          count: 1250,
          timestamp: new Date().toISOString(),
          severity: 'info'
        },
        {
          id: '2',
          type: 'trades_executed',
          description: `${15000 + Math.floor(Math.random() * 1000)} trades executed in the last hour`,
          count: 15000,
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          severity: 'success'
        },
        {
          id: '3',
          type: 'security_alert',
          description: `${3 + Math.floor(Math.random() * 5)} suspicious login attempts blocked`,
          count: 3,
          timestamp: new Date(Date.now() - 1800000).toISOString(),
          severity: 'warning'
        }
      ];

      const mockAlerts: SystemAlert[] = [
        {
          id: '1',
          type: 'maintenance',
          message: 'Scheduled maintenance in 2 hours',
          severity: 'info',
          timestamp: new Date().toISOString(),
          acknowledged: false
        },
        {
          id: '2',
          type: 'performance',
          message: 'High CPU usage on trading-server-1 (78%)',
          severity: 'warning',
          timestamp: new Date(Date.now() - 900000).toISOString(),
          acknowledged: false
        }
      ];

      setDashboardStats(mockStats);
      setRecentActivities(mockActivities);
      setSystemAlerts(mockAlerts);
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize dashboard
  useEffect(() => {
    loadDashboardData();
    
    // Set up auto-refresh
    const interval = setInterval(loadDashboardData, 30000); // Refresh every 30 seconds
    setRefreshInterval(interval);
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [loadDashboardData]);

  // Handle alert acknowledgment
  const handleAcknowledgeAlert = useCallback((alertId: string) => {
    setSystemAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true }
          : alert
      )
    );
    toast.success('Alert acknowledged');
  }, []);

  // Handle tab change
  const handleTabChange = useCallback((tab: typeof activeTab) => {
    setActiveTab(tab);
  }, []);

  // Get severity color
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'text-red-400 bg-red-900/20';
      case 'warning': return 'text-yellow-400 bg-yellow-900/20';
      case 'success': return 'text-green-400 bg-green-900/20';
      default: return 'text-blue-400 bg-blue-900/20';
    }
  };

  // Get health status color
  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  if (isLoading && !dashboardStats) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-white mt-4">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold">TigerEx Ultimate Admin</h1>
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <span>Welcome back,</span>
              <span className="text-white font-medium">{currentUser?.firstName}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Alerts Indicator */}
            <div className="relative">
              <button className="p-2 text-gray-400 hover:text-white transition-colors">
                <BellIcon className="h-6 w-6" />
                {systemAlerts.filter(alert => !alert.acknowledged).length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {systemAlerts.filter(alert => !alert.acknowledged).length}
                  </span>
                )}
              </button>
            </div>
            
            {/* User Menu */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">
                  {currentUser?.firstName?.[0]}{currentUser?.lastName?.[0]}
                </span>
              </div>
              <span className="text-sm text-gray-400">{currentUser?.role}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-gray-800 border-b border-gray-700 px-6">
        <div className="flex space-x-8">
          {[
            { key: 'overview', label: 'Overview', icon: ChartBarIcon },
            { key: 'users', label: 'Users', icon: UsersIcon },
            { key: 'trading', label: 'Trading', icon: CurrencyDollarIcon },
            { key: 'monitoring', label: 'Monitoring', icon: ServerIcon },
            { key: 'compliance', label: 'Compliance', icon: ShieldCheckIcon },
            { key: 'reports', label: 'Reports', icon: DocumentArrowDownIcon },
            { key: 'settings', label: 'Settings', icon: Cog6ToothIcon }
          ].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => handleTabChange(key as typeof activeTab)}
              className={clsx(
                'flex items-center space-x-2 py-4 px-2 text-sm font-medium border-b-2 transition-colors',
                activeTab === key
                  ? 'text-blue-400 border-blue-400'
                  : 'text-gray-400 border-transparent hover:text-white hover:border-gray-600'
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Stats Grid */}
              {dashboardStats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard
                    title="Total Users"
                    value={formatNumber(dashboardStats.totalUsers)}
                    change="+12.5%"
                    changeType="positive"
                    icon={UsersIconSolid}
                    color="blue"
                  />
                  <StatCard
                    title="Active Users"
                    value={formatNumber(dashboardStats.activeUsers)}
                    change="+8.2%"
                    changeType="positive"
                    icon={UsersIcon}
                    color="green"
                  />
                  <StatCard
                    title="Daily Volume"
                    value={`$${formatNumber(dashboardStats.dailyVolume)}`}
                    change="+15.3%"
                    changeType="positive"
                    icon={CurrencyDollarIconSolid}
                    color="purple"
                  />
                  <StatCard
                    title="Total Trades"
                    value={formatNumber(dashboardStats.totalTrades)}
                    change="+22.1%"
                    changeType="positive"
                    icon={ChartBarIconSolid}
                    color="orange"
                  />
                </div>
              )}

              {/* Charts and Activities */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Real-time Chart */}
                <div className="lg:col-span-2 bg-gray-800 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Trading Volume (24h)</h3>
                  <RealTimeChart />
                </div>

                {/* System Health */}
                <div className="bg-gray-800 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">System Health</h3>
                  <div className="space-y-3">
                    {dashboardStats && Object.entries(dashboardStats.systemHealth).map(([service, status]) => (
                      <div key={service} className="flex items-center justify-between">
                        <span className="text-sm text-gray-300 capitalize">
                          {service.replace('_', ' ')}
                        </span>
                        <div className="flex items-center space-x-2">
                          <div className={clsx(
                            'w-2 h-2 rounded-full',
                            status === 'healthy' ? 'bg-green-400' :
                            status === 'warning' ? 'bg-yellow-400' : 'bg-red-400'
                          )} />
                          <span className={clsx('text-sm capitalize', getHealthColor(status))}>
                            {status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Activities and Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activities */}
                <div className="bg-gray-800 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Recent Activities</h3>
                  <div className="space-y-4">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className="flex items-start space-x-3">
                        <div className={clsx(
                          'w-2 h-2 rounded-full mt-2',
                          activity.severity === 'success' ? 'bg-green-400' :
                          activity.severity === 'warning' ? 'bg-yellow-400' :
                          activity.severity === 'error' ? 'bg-red-400' : 'bg-blue-400'
                        )} />
                        <div className="flex-1">
                          <p className="text-sm text-gray-300">{activity.description}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatDate(activity.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* System Alerts */}
                <div className="bg-gray-800 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">System Alerts</h3>
                  <div className="space-y-4">
                    {systemAlerts.map((alert) => (
                      <div key={alert.id} className={clsx(
                        'p-3 rounded-lg border',
                        alert.severity === 'error' ? 'border-red-500 bg-red-900/20' :
                        alert.severity === 'warning' ? 'border-yellow-500 bg-yellow-900/20' :
                        'border-blue-500 bg-blue-900/20'
                      )}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-sm text-white">{alert.message}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              {formatDate(alert.timestamp)}
                            </p>
                          </div>
                          {!alert.acknowledged && (
                            <button
                              onClick={() => handleAcknowledgeAlert(alert.id)}
                              className="text-xs text-blue-400 hover:text-blue-300 ml-2"
                            >
                              Acknowledge
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <QuickActions />
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div
              key="users"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <UserManagement />
            </motion.div>
          )}

          {activeTab === 'trading' && (
            <motion.div
              key="trading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <TradingPairManagement />
            </motion.div>
          )}

          {activeTab === 'monitoring' && (
            <motion.div
              key="monitoring"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <SystemMonitoring />
            </motion.div>
          )}

          {activeTab === 'compliance' && (
            <motion.div
              key="compliance"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CompliancePanel />
            </motion.div>
          )}

          {activeTab === 'reports' && (
            <motion.div
              key="reports"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <ReportsPanel />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <SettingsPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default AdminDashboard;