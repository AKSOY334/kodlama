import { Task } from './types';

export function cn(...classes: (string | undefined | null | false)[]) {
  return classes.filter(Boolean).join(' ');
}

export function formatDate(dateString: string | null): string {
  if (!dateString) return '-';
  
  const date = new Date(dateString);
  return date.toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string | null, timeString: string | null): string {
  if (!dateString) return '-';
  
  const date = new Date(dateString);
  let formatted = date.toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  
  if (timeString) {
    formatted += ` ${timeString}`;
  }
  
  return formatted;
}

export function isTaskOverdue(task: Task): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  
  const dueDateTime = new Date(task.dueDate);
  if (task.dueTime) {
    const [hours, minutes] = task.dueTime.split(':');
    dueDateTime.setHours(parseInt(hours), parseInt(minutes));
  }
  
  return dueDateTime < new Date();
}

export function isTaskDueSoon(task: Task): boolean {
  if (!task.dueDate || task.status === 'completed') return false;
  
  const dueDateTime = new Date(task.dueDate);
  if (task.dueTime) {
    const [hours, minutes] = task.dueTime.split(':');
    dueDateTime.setHours(parseInt(hours), parseInt(minutes));
  }
  
  const now = new Date();
  const hoursDiff = (dueDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  return hoursDiff > 0 && hoursDiff <= 24;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-green-500/20 text-green-300 border-green-400/40';
    case 'in-progress':
      return 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40';
    case 'pending':
      return 'bg-gray-500/20 text-gray-300 border-gray-400/40';
    default:
      return 'bg-gray-500/20 text-gray-300 border-gray-400/40';
  }
}

export function getStatusText(status: string): string {
  switch (status) {
    case 'completed':
      return 'Tamamlandı';
    case 'in-progress':
      return 'Devam Ediyor';
    case 'pending':
      return 'Beklemede';
    default:
      return status;
  }
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'work': 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    'personal': 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    'shopping': 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    'health': 'bg-red-500/20 text-red-300 border-red-400/40',
    'education': 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
    'other': 'bg-gray-500/20 text-gray-300 border-gray-400/40',
  };
  
  return colors[category.toLowerCase()] || colors['other'];
}
