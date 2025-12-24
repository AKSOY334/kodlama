'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { tasksAPI } from '@/lib/api';
import { Task } from '@/lib/types';
import Navbar from '@/components/Navbar';
import FilterBar from '@/components/FilterBar';
import TaskCard from '@/components/TaskCard';
import Button from '@/components/Button';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    search: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [tasks, filters]);

  const fetchTasks = async () => {
    try {
      const response = await tasksAPI.getAll();
      setTasks(response.data.data);
    } catch (error: any) {
      toast.error('Görevler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...tasks];

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter((task) => task.status === filters.status);
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter((task) => task.category === filters.category);
    }

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchLower) ||
          task.description?.toLowerCase().includes(searchLower)
      );
    }

    setFilteredTasks(filtered);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Bu görevi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await tasksAPI.delete(id);
      setTasks(tasks.filter((task) => task.id !== id));
      toast.success('Görev silindi');
    } catch (error: any) {
      toast.error('Görev silinemedi');
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await tasksAPI.update(id, { status });
      setTasks(
        tasks.map((task) =>
          task.id === id ? { ...task, status: status as any } : task
        )
      );
      toast.success('Durum güncellendi');
    } catch (error: any) {
      toast.error('Durum güncellenemedi');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-gradient overflow-hidden">
        {/* Background animated elements */}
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

  return (
    <div className="min-h-screen bg-app-gradient text-slate-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-fadeIn">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
              Görevlerim
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Toplam {filteredTasks.length} görev
            </p>
          </div>
          <Link href="/tasks/new">
            <Button variant="gradient" size="md">+ Yeni Görev</Button>
          </Link>
        </div>

        <FilterBar onFilterChange={setFilters} />

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-t-transparent border-cyan-400 mx-auto"></div>
            <p className="mt-4 text-slate-300">Görevler yükleniyor...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-16 glass-card rounded-2xl">
            <svg
              className="mx-auto h-12 w-12 text-slate-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="mt-3 text-base font-semibold">Görev yok</h3>
            <p className="mt-1 text-sm text-slate-300">
              İlk görevinizi oluşturarak başlayın
            </p>
            <div className="mt-6">
              <Link href="/tasks/new">
                <Button variant="gradient">+ Yeni Görev Ekle</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
            {filteredTasks.map((task, i) => (
              <div key={task.id} style={{ animationDelay: `${i * 40}ms` }} className="animate-slideUp">
                <TaskCard
                  task={task}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
