'use client';

import { useState } from 'react';
import { Attachment } from '@/lib/types';
import { attachmentsAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import FileDetailModal from './FileDetailModal';

interface AttachmentListProps {
    attachments: Attachment[];
    onDelete?: (id: number) => void;
    onFileClick?: (file: Attachment) => void;
}

export default function AttachmentList({ attachments, onDelete, onFileClick }: AttachmentListProps) {
    const [selectedFile, setSelectedFile] = useState<Attachment | null>(null);

    const handleFileClick = (file: Attachment) => {
        if (onFileClick) {
            onFileClick(file);
        } else {
            setSelectedFile(file);
        }
    };

    const handleDownload = async (e: React.MouseEvent, attachment: Attachment) => {
        e.stopPropagation(); // Prevent modal opening
        try {
            await attachmentsAPI.download(attachment.id, attachment.originalName);
            toast.success('İndirme başlatıldı');
        } catch (error) {
            toast.error('Dosya indirilemedi');
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation(); // Prevent modal opening
        if (!onDelete) return; // Read-only mode

        if (!confirm('Dosyayı silmek istediğinizden emin misiniz?')) return;

        try {
            await attachmentsAPI.delete(id);
            onDelete(id);
            toast.success('Dosya silindi');
        } catch (error) {
            toast.error('Dosya silinemedi');
        }
    };

    if (attachments.length === 0) {
        return (
            <p className="text-sm text-slate-400 italic py-2">Henüz dosya eklenmemiş.</p>
        );
    }

    return (
        <>
            <ul className="space-y-3 mt-4">
                {attachments.map((file) => (
                    <li
                        key={file.id}
                        onClick={() => handleFileClick(file)}
                        className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-colors cursor-pointer group border border-slate-700/50 hover:border-cyan-500/30"
                    >
                        <div className="flex items-center overflow-hidden">
                            <div className="flex-shrink-0 w-8 h-8 rounded bg-slate-700 flex items-center justify-center mr-3 text-slate-300 group-hover:text-cyan-400 transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-200 truncate pr-4 group-hover:text-white transition-colors" title={file.originalName}>
                                    {file.originalName}
                                </p>
                                <p className="text-xs text-slate-500 group-hover:text-slate-400">
                                    {(file.size / 1024).toFixed(1)} KB • {new Date(file.createdAt).toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-2 flex-shrink-0">
                            <button
                                onClick={(e) => handleDownload(e, file)}
                                className="p-1.5 text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/10 rounded transition-colors"
                                title="İndir"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                            </button>
                            {onDelete && (
                                <button
                                    onClick={(e) => handleDelete(e, file.id)}
                                    className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors"
                                    title="Sil"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </li>
                ))}
            </ul>

            {selectedFile && (
                <FileDetailModal
                    file={selectedFile}
                    isOpen={!!selectedFile}
                    onClose={() => setSelectedFile(null)}
                />
            )}
        </>
    );
}
