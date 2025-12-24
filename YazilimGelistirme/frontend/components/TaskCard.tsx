'use client';

import Link from 'next/link';
import { Task, Attachment } from '@/lib/types'; // Attachment imported
import FileDetailModal from './FileDetailModal';
import FileListModal from './FileListModal';
import { useState } from 'react'; import {
  formatDateTime,
  getStatusColor,
  getStatusText,
  getCategoryColor,
  isTaskOverdue,
  isTaskDueSoon,
} from '@/lib/utils';
import Button from './Button';

interface TaskCardProps {
  task: Task;
  onDelete: (id: number) => void;
  onStatusChange: (id: number, status: string) => void;
}

export default function TaskCard({ task, onDelete, onStatusChange }: TaskCardProps) {
  const [selectedFile, setSelectedFile] = useState<Attachment | null>(null);
  const [showFileList, setShowFileList] = useState(false);

  const handleAttachmentClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click if any
    if (task.attachments && task.attachments.length === 1) {
      setSelectedFile(task.attachments[0]);
    } else if (task.attachments && task.attachments.length > 1) {
      setShowFileList(true);
    }
  };

  const isOverdue = isTaskOverdue(task);
  const isDueSoon = isTaskDueSoon(task);

  const handleStatusClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const statusOrder = ['pending', 'in-progress', 'completed'];
    const currentIndex = statusOrder.indexOf(task.status);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
    onStatusChange(task.id, nextStatus);
  };

  return (
    <div
      className={`glass-card rounded-2xl p-6 transition-all hover-glow ${task.status === 'completed'
        ? 'border-green-400/40'
        : isOverdue
          ? 'border-red-400/40'
          : isDueSoon
            ? 'border-yellow-400/40'
            : ''
        }`}
    >
      <div className="flex justify-between items-start mb-4 gap-4">
        <h3 className="text-lg font-bold text-gray-100 flex-1">
          {task.title}
        </h3>
        <div className="flex gap-2 flex-shrink-0">
          <Link href={`/tasks/${task.id}`}>
            <button className="px-3 py-1.5 text-sm font-semibold rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 hover:border-cyan-400 transition-all duration-300">
              Düzenle
            </button>
          </Link>
          <button
            onClick={() => onDelete(task.id)}
            className="px-3 py-1.5 text-sm font-semibold rounded-lg bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30 hover:border-red-400 transition-all duration-300"
          >
            Sil
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-gray-300 text-sm mb-4 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
            task.status
          )}`}
        >
          {getStatusText(task.status)}
        </span>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(
            task.category
          )}`}
        >
          {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
        </span>
      </div>

      {task.dueDate && (
        <div className="flex items-center text-sm text-gray-300 mb-4">
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span
            className={
              isOverdue
                ? 'text-red-400 font-bold'
                : isDueSoon
                  ? 'text-yellow-400 font-bold'
                  : 'text-gray-300'
            }
          >
            {formatDateTime(task.dueDate, task.dueTime)}
            {isOverdue && ' (Gecikmiş)'}
            {isDueSoon && !isOverdue && ' (Yaklaşıyor)'}
          </span>
        </div>
      )}

      {/* Footer with Attachment Indicator */}
      {task.attachments && task.attachments.length > 0 && (
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100">
          <div
            className="flex items-center text-xs text-slate-500 hover:text-cyan-600 cursor-pointer transition-colors"
            onClick={handleAttachmentClick}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
            <span className="font-medium">
              {task.attachments.length === 1
                ? (task.attachments[0].originalName.length > 20
                  ? task.attachments[0].originalName.substring(0, 20) + '...'
                  : task.attachments[0].originalName)
                : `${task.attachments.length} Dosya`
              }
            </span>
          </div>
        </div>
      )}

      {/* Modals */}
      {selectedFile && (
        <FileDetailModal
          file={selectedFile}
          isOpen={true}
          onClose={() => setSelectedFile(null)}
        />
      )}
      {showFileList && task.attachments && (
        <FileListModal
          attachments={task.attachments}
          onClose={() => setShowFileList(false)}
          onFileSelect={(file) => {
            setShowFileList(false);
            // Small timeout to allow modal to close/unmount before opening the next one (optional but safe)
            // Actually React state updates are batched, so setting both is fine.
            setSelectedFile(file);
          }}
        />
      )}

      {task.status !== 'completed' && (
        <Button
          variant="secondary"
          size="sm"
          fullWidth
          onClick={handleStatusClick}
        >
          {task.status === 'pending'
            ? 'Başlat'
            : task.status === 'in-progress'
              ? 'Tamamla'
              : 'Yeniden Aç'}
        </Button>
      )}
    </div>
  );
}
