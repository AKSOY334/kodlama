'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { tasksAPI } from '@/lib/api';
import { Task } from '@/lib/types';
import Navbar from '@/components/Navbar';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Textarea from '@/components/Textarea';
import Select from '@/components/Select';
import Card from '@/components/Card';
import FileUpload from '@/components/FileUpload';
import AttachmentList from '@/components/AttachmentList';
import { attachmentsAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function EditTaskPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const taskId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [task, setTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'work',
    status: 'pending',
    dueDate: '',
    dueTime: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user && taskId) {
      fetchTask();
    }
  }, [user, taskId]);

  const fetchTask = async () => {
    try {
      // Backend'de tekil görev endpoint'i olmadığı için tüm görevleri çekip filtreleyelim
      const response = await tasksAPI.getAll();
      const tasks = response.data.data;
      const taskData = tasks.find((t: Task) => t.id === parseInt(taskId));

      if (!taskData) {
        toast.error('Görev bulunamadı');
        router.push('/dashboard');
        return;
      }

      setTask(taskData);

      // Fetch attachments
      try {
        const attachRes = await attachmentsAPI.getList(taskData.id);
        setTask(prev => prev ? { ...prev, attachments: attachRes.data.data } : null);
      } catch (err) {
        console.error('Attachments fetch failed', err);
      }

      setFormData({
        title: taskData.title,
        description: taskData.description || '',
        category: taskData.category,
        status: taskData.status,
        dueDate: taskData.dueDate || '',
        dueTime: taskData.dueTime || '',
      });
    } catch (error: any) {
      toast.error('Görev yüklenemedi');
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await tasksAPI.update(parseInt(taskId), {
        title: formData.title,
        description: formData.description || undefined,
        category: formData.category,
        status: formData.status,
        dueDate: formData.dueDate || undefined,
        dueTime: formData.dueTime || undefined,
      });

      toast.success('Görev başarıyla güncellendi');
      router.push('/dashboard');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Görev güncellenemedi';
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user || loading) {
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

  return (
    <div className="min-h-screen bg-app-gradient">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-6">
          <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">Görevi Düzenle</h1>
          <p className="text-gray-300 mt-2 font-medium">Görev bilgilerini güncelleyin</p>
        </div>

        <div className="glass-card rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Başlık *"
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              placeholder="Görev başlığı"
              required
              disabled={saving}
            />

            <Textarea
              label="Açıklama"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Görev açıklaması (opsiyonel)"
              disabled={saving}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Select
                label="Kategori *"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                options={[
                  { value: 'work', label: 'İş' },
                  { value: 'personal', label: 'Kişisel' },
                  { value: 'shopping', label: 'Alışveriş' },
                  { value: 'health', label: 'Sağlık' },
                  { value: 'education', label: 'Eğitim' },
                  { value: 'other', label: 'Diğer' },
                ]}
                required
                disabled={saving}
              />

              <Select
                label="Durum *"
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                options={[
                  { value: 'pending', label: 'Beklemede' },
                  { value: 'in-progress', label: 'Devam Ediyor' },
                  { value: 'completed', label: 'Tamamlandı' },
                ]}
                required
                disabled={saving}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Son Tarih"
                type="date"
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
                disabled={saving}
              />

              <Input
                label="Son Saat"
                type="time"
                value={formData.dueTime}
                onChange={(e) =>
                  setFormData({ ...formData, dueTime: e.target.value })
                }
                disabled={saving}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={saving}>
                {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.push('/dashboard')}
                disabled={saving}
              >
                İptal
              </Button>
            </div>
          </form>
        </div>

        {/* File Attachments Section */}
        <div className="mt-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">Dosyalar</h2>
            <p className="text-gray-300 mt-1">Bu göreve ait dosyaları yönetin</p>
          </div>

          <div className="glass-card rounded-2xl p-8 shadow-2xl">
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-slate-200 mb-4">Yeni Dosya Yükle</h3>
              <FileUpload
                taskId={parseInt(taskId)}
                onUploadComplete={(newFile) => {
                  setTask(prev => prev ? { ...prev, attachments: [newFile, ...(prev.attachments || [])] } : null);
                }}
              />
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-200 mb-4">Ekli Dosyalar</h3>
              {task?.attachments && (
                <AttachmentList
                  attachments={task.attachments}
                  onDelete={(deletedId) => {
                    setTask(prev => prev ? { ...prev, attachments: prev.attachments?.filter(a => a.id !== deletedId) } : null);
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
