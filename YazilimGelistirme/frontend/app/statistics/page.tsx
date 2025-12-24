'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { tasksAPI } from '@/lib/api';
import { TaskStats } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Card from '@/components/Card';
import toast from 'react-hot-toast';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const STATUS_COLORS = {
  pending: '#6B7280',
  'in-progress': '#3B82F6',
  completed: '#10B981',
};

const CATEGORY_COLORS = {
  work: '#8B5CF6',
  personal: '#EC4899',
  shopping: '#F97316',
  health: '#EF4444',
  education: '#6366F1',
  other: '#6B7280',
};

export default function StatisticsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<TaskStats | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await tasksAPI.getStats();
      setStats(response.data.data);
    } catch (error: any) {
      toast.error('İstatistikler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-gradient overflow-hidden">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
        <div className="text-center relative z-10">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-transparent border-cyan-400 mx-auto shadow-lg shadow-cyan-500/50"></div>
          <p className="mt-6 text-lg text-gray-300 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-app-gradient">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-transparent border-cyan-400 mx-auto shadow-lg shadow-cyan-500/50"></div>
            <p className="mt-6 text-lg text-gray-300 font-medium">İstatistikler yükleniyor...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-app-gradient">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <p className="text-gray-300 text-lg">İstatistik verisi bulunamadı</p>
          </div>
        </div>
      </div>
    );
  }

  // Prepare data for charts
  const statusData = Object.entries(stats.byStatus).map(([status, count]) => ({
    name:
      status === 'pending'
        ? 'Beklemede'
        : status === 'in-progress'
        ? 'Devam Ediyor'
        : 'Tamamlandı',
    value: count,
    color: STATUS_COLORS[status as keyof typeof STATUS_COLORS],
  }));

  const categoryData = Object.entries(stats.byCategory).map(([category, count]) => ({
    name:
      category === 'work'
        ? 'İş'
        : category === 'personal'
        ? 'Kişisel'
        : category === 'shopping'
        ? 'Alışveriş'
        : category === 'health'
        ? 'Sağlık'
        : category === 'education'
        ? 'Eğitim'
        : 'Diğer',
    count: count,
    color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS],
  }));

  const completionRate =
    stats.totalTasks > 0
      ? ((stats.byStatus.completed || 0) / stats.totalTasks) * 100
      : 0;

  return (
    <div className="min-h-screen bg-app-gradient">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
        <div className="mb-8">
          <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">İstatistikler</h1>
          <p className="text-gray-300 mt-2 font-medium">Görev istatistikleriniz ve analizi</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="glass-card rounded-2xl p-6 hover-glow animate-slideUp">
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-300">Toplam Görev</p>
              <p className="text-4xl font-black bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent mt-3">
                {stats.totalTasks}
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 hover-glow animate-slideUp" style={{ animationDelay: '100ms' }}>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-300">Beklemede</p>
              <p className="text-4xl font-black text-gray-400 mt-3">
                {stats.byStatus.pending || 0}
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 hover-glow animate-slideUp" style={{ animationDelay: '200ms' }}>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-300">Devam Ediyor</p>
              <p className="text-4xl font-black text-cyan-400 mt-3">
                {stats.byStatus['in-progress'] || 0}
              </p>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6 hover-glow animate-slideUp" style={{ animationDelay: '300ms' }}>
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-300">Tamamlandı</p>
              <p className="text-4xl font-black text-green-400 mt-3">
                {stats.byStatus.completed || 0}
              </p>
            </div>
          </div>
        </div>

        {/* Completion Rate */}
        <div className="glass-card rounded-2xl p-8 mb-8 hover-glow">
          <h3 className="text-xl font-bold text-gray-200 mb-6">
            Tamamlanma Oranı
          </h3>
          <div className="flex items-center">
            <div className="flex-1">
              <div className="w-full bg-slate-700/50 rounded-full h-8 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-400 to-emerald-500 h-8 rounded-full transition-all duration-500 shadow-lg shadow-green-500/50"
                  style={{ width: `${completionRate}%` }}
                ></div>
              </div>
            </div>
            <div className="ml-6">
              <span className="text-3xl font-black bg-gradient-to-r from-green-300 to-emerald-300 bg-clip-text text-transparent">
                {completionRate.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Status Distribution */}
          <div className="glass-card rounded-2xl p-8 hover-glow">
            <h3 className="text-xl font-bold text-gray-200 mb-6">
              Durum Dağılımı
            </h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: any) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #475569', 
                      borderRadius: '8px',
                      color: '#e2e8f0'
                    }}
                    labelStyle={{ color: '#e2e8f0' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    formatter={(value: any) => [value, 'Adet']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-400">
                Veri bulunmamaktadır
              </div>
            )}
          </div>

          {/* Category Distribution */}
          <div className="glass-card rounded-2xl p-8 hover-glow">
            <h3 className="text-xl font-bold text-gray-200 mb-6">
              Kategori Dağılımı
            </h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #475569', 
                      borderRadius: '8px',
                      color: '#e2e8f0'
                    }}
                    labelStyle={{ color: '#e2e8f0' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                    formatter={(value: any) => [value, 'Adet']}
                  />
                  <Bar dataKey="count" fill="#8884d8">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-400">
                Veri bulunmamaktadır
              </div>
            )}
          </div>
        </div>

        {/* Detailed Stats Table */}
        <div className="mt-8">
          <div className="glass-card rounded-2xl p-8 hover-glow">
            <h3 className="text-xl font-bold text-gray-200 mb-6">
              Detaylı İstatistikler
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-700">
                <thead>
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">
                      Görev Sayısı
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">
                      Yüzde
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {categoryData.map((item) => (
                    <tr key={item.name} className="hover:bg-slate-700/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div
                            className="w-4 h-4 rounded-full mr-3 shadow-lg"
                            style={{ backgroundColor: item.color }}
                          ></div>
                          <span className="text-sm font-semibold text-gray-200">
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">
                        {item.count}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">
                        {stats.totalTasks > 0
                          ? ((item.count / stats.totalTasks) * 100).toFixed(1)
                          : 0}
                        %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
