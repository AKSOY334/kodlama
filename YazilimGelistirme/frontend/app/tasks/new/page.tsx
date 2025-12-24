'use client';

import { useEffect, useState, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { tasksAPI, attachmentsAPI } from '@/lib/api';
import Navbar from '@/components/Navbar';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Textarea from '@/components/Textarea';
import Select from '@/components/Select';
import toast from 'react-hot-toast';

export default function NewTaskPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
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

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Convert FileList to array and append to existing files
      const newFiles = Array.from(e.target.files);
      setFiles(prev => [...prev, ...newFiles]);
    }
    // Reset input value to allow selecting the same file again if needed
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create Task
      const response = await tasksAPI.create({
        title: formData.title,
        description: formData.description || undefined,
        category: formData.category,
        status: formData.status,
        dueDate: formData.dueDate || undefined,
        dueTime: formData.dueTime || undefined,
      });

      const taskId = response.data.data.id;

      // 2. Upload Files if exist
      if (files.length > 0) {
        const uploadPromises = files.map(file => {
          const fileData = new FormData();
          fileData.append('file', file);
          fileData.append('taskId', taskId.toString());
          return attachmentsAPI.upload(fileData);
        });

        try {
          await Promise.all(uploadPromises);
          toast.success(`${files.length} dosya yüklendi`);
        } catch (uploadError) {
          console.error('File upload failed:', uploadError);
          toast.error('Görev oluşturuldu fakat bazı dosyalar yüklenemedi.');
        }
      }

      toast.success('Görev başarıyla oluşturuldu');
      router.push('/dashboard');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Görev oluşturulamadı';
      toast.error(message);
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

  return (
    <div className="min-h-screen bg-app-gradient">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
        <div className="mb-6">
          <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">Yeni Görev</h1>
          <p className="text-gray-300 mt-2 font-medium">Yeni bir görev oluşturun</p>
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
              disabled={loading}
            />

            <Textarea
              label="Açıklama"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Görev açıklaması (opsiyonel)"
              disabled={loading}
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Dosya Ekle (Opsiyonel, Çoklu Seçim)
              </label>
              <div className="relative">
                <input
                  type="file"
                  onChange={handleFileChange}
                  multiple
                  className="block w-full text-sm text-gray-300
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-slate-700 file:text-cyan-300
                            hover:file:bg-slate-600
                            cursor-pointer"
                  disabled={loading}
                />
              </div>

              {files.length > 0 && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Seçilen Dosyalar ({files.length})</p>
                  <ul className="bg-slate-800/50 rounded-lg divide-y divide-slate-700/50 border border-slate-700/50 overflow-hidden">
                    {files.map((f, index) => (
                      <li key={index} className="flex items-center justify-between p-3 hover:bg-slate-700/30 transition-colors">
                        <div className="flex items-center overflow-hidden">
                          <svg className="w-5 h-5 text-cyan-500 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                          </svg>
                          <span className="text-sm text-gray-200 truncate">{f.name}</span>
                          <span className="text-xs text-gray-500 ml-2">({(f.size / 1024).toFixed(1)} KB)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(index)}
                          className="text-gray-500 hover:text-red-400 transition-colors p-1"
                          title="Dosyayı kaldır"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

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
                disabled={loading}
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
                disabled={loading}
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
                disabled={loading}
              />

              <Input
                label="Son Saat"
                type="time"
                value={formData.dueTime}
                onChange={(e) =>
                  setFormData({ ...formData, dueTime: e.target.value })
                }
                disabled={loading}
              />
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={loading}>
                {loading ? 'Oluşturuluyor...' : 'Görevi Oluştur'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.push('/dashboard')}
                disabled={loading}
              >
                İptal
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
