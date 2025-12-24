'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { adminAPI } from '@/lib/api';
import { Task, User } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Button from '@/components/Button';
import toast from 'react-hot-toast';

export default function AdminDashboardPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    // Assignment Modal State
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        if (!authLoading && (!user || user.role !== 'admin')) {
            toast.error('Bu sayfaya erişim yetkiniz yok.');
            router.push('/dashboard');
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user?.role === 'admin') {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        try {
            const [tasksRes, usersRes] = await Promise.all([
                adminAPI.getAllTasks(),
                adminAPI.getUsers()
            ]);
            setTasks(tasksRes.data.data);
            setUsers(usersRes.data.data);
        } catch (error) {
            toast.error('Veriler yüklenemedi.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Bu görevi silmek istediğinizden emin misiniz?')) return;

        try {
            await adminAPI.deleteTask(id);
            setTasks(tasks.filter(t => t.id !== id));
            toast.success('Görev silindi.');
        } catch (error) {
            toast.error('Görev silinemedi.');
        }
    };

    const openAssignModal = (task: Task) => {
        setSelectedTask(task);
        setSelectedUserId(task.userId.toString());
        setAssignModalOpen(true);
    };

    const handleAssign = async () => {
        if (!selectedTask || !selectedUserId) return;

        setAssigning(true);
        try {
            await adminAPI.assignTask(selectedTask.id, parseInt(selectedUserId));

            // Update local state
            setTasks(tasks.map(t =>
                t.id === selectedTask.id
                    ? { ...t, userId: parseInt(selectedUserId), userName: users.find(u => u.userId === parseInt(selectedUserId))?.name }
                    : t
            ));

            toast.success('Görev başarıyla atandı.');
            setAssignModalOpen(false);
        } catch (error) {
            toast.error('Görev atanamadı.');
        } finally {
            setAssigning(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen bg-app-gradient flex items-center justify-center">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-t-transparent border-cyan-400"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-app-gradient text-slate-100">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h1 className="text-4xl font-black bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
                            Yönetim Paneli
                        </h1>
                        <p className="text-gray-300 mt-2">Sistemdeki tüm görevleri yönetin</p>
                    </div>
                    <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700">
                        <span className="text-gray-400 text-sm">Toplam Görev:</span>
                        <span className="ml-2 text-xl font-bold text-white">{tasks.length}</span>
                    </div>
                </div>

                <div className="glass-card rounded-2xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-700">
                            <thead className="bg-slate-800/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">ID</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Başlık</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Kullanıcı</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Kategori</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Durum</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-300 uppercase tracking-wider">İşlemler</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/50">
                                {tasks.map((task) => (
                                    <tr key={task.id} className="hover:bg-slate-700/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{task.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{task.title}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                            {task.userName || `User #${task.userId}`}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-slate-700 text-slate-300 capitalize">
                                                {task.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${task.status === 'completed' ? 'bg-green-500/20 text-green-300' :
                                                task.status === 'in-progress' ? 'bg-blue-500/20 text-blue-300' :
                                                    'bg-gray-500/20 text-gray-300'
                                                }`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => openAssignModal(task)}
                                                className="text-cyan-400 hover:text-cyan-300 transition-colors"
                                            >
                                                Ata
                                            </button>
                                            <button
                                                onClick={() => handleDelete(task.id)}
                                                className="text-red-400 hover:text-red-300 transition-colors"
                                            >
                                                Sil
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {tasks.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            Sistemde hiç görev bulunmamaktadır.
                        </div>
                    )}
                </div>
            </div>

            {/* Assignment Modal */}
            {assignModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md border border-slate-700 shadow-2xl animate-scaleUp">
                        <h3 className="text-xl font-bold text-white mb-4">Görevi Ata</h3>
                        <p className="text-sm text-gray-400 mb-4">
                            "{selectedTask?.title}" görevini kime atamak istiyorsunuz?
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-300 mb-2">Kullanıcı Seçin</label>
                            <select
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                                value={selectedUserId}
                                onChange={(e) => setSelectedUserId(e.target.value)}
                            >
                                {users.map(u => (
                                    <option key={u.userId} value={u.userId}>
                                        {u.name} ({u.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setAssignModalOpen(false)}
                                className="px-4 py-2 rounded-lg text-gray-300 hover:bg-slate-700 transition-colors"
                                disabled={assigning}
                            >
                                İptal
                            </button>
                            <button
                                onClick={handleAssign}
                                className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition-colors"
                                disabled={assigning}
                            >
                                {assigning ? 'Atanıyor...' : 'Ata'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Debug Info Overlay */}
            <div className="fixed bottom-4 right-4 bg-black/80 text-xs text-slate-300 p-2 rounded pointer-events-none opacity-70 z-50">
                <p>Role: <span className="text-yellow-400">{user?.role}</span></p>
                <p>Token: <span className="text-green-400">{user?.token?.substring(0, 15)}...</span></p>
            </div>
        </div>
    );
}
