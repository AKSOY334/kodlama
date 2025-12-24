'use client';

import { useState } from 'react';

interface FilterBarProps {
  onFilterChange: (filters: {
    status: string;
    category: string;
    search: string;
  }) => void;
}

export default function FilterBar({ onFilterChange }: FilterBarProps) {
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');

  const handleFilterChange = (
    newStatus: string,
    newCategory: string,
    newSearch: string
  ) => {
    setStatus(newStatus);
    setCategory(newCategory);
    setSearch(newSearch);
    onFilterChange({
      status: newStatus,
      category: newCategory,
      search: newSearch,
    });
  };

  return (
    <div className="glass-card rounded-2xl p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div>
          <label className="block text-sm font-semibold text-gray-200 mb-2">
            Ara
          </label>
          <input
            type="text"
            value={search}
            onChange={(e) => handleFilterChange(status, category, e.target.value)}
            placeholder="Görev ara..."
            className="w-full bg-slate-700/50 border border-slate-600 hover:border-cyan-400/70 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-white placeholder-gray-500 transition-all duration-300 rounded-lg px-4 py-3 font-medium focus:outline-none"
          />
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-semibold text-gray-200 mb-2">
            Durum
          </label>
          <select
            value={status}
            onChange={(e) => handleFilterChange(e.target.value, category, search)}
            className="w-full bg-slate-700/50 border border-slate-600 hover:border-purple-400/70 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 text-white transition-all duration-300 rounded-lg px-4 py-3 font-medium focus:outline-none"
          >
            <option value="all" className="bg-slate-800">Tümü</option>
            <option value="pending" className="bg-slate-800">Beklemede</option>
            <option value="in-progress" className="bg-slate-800">Devam Ediyor</option>
            <option value="completed" className="bg-slate-800">Tamamlandı</option>
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-semibold text-gray-200 mb-2">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => handleFilterChange(status, e.target.value, search)}
            className="w-full bg-slate-700/50 border border-slate-600 hover:border-pink-400/70 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 text-white transition-all duration-300 rounded-lg px-4 py-3 font-medium focus:outline-none"
          >
            <option value="all" className="bg-slate-800">Tümü</option>
            <option value="work" className="bg-slate-800">İş</option>
            <option value="personal" className="bg-slate-800">Kişisel</option>
            <option value="shopping" className="bg-slate-800">Alışveriş</option>
            <option value="health" className="bg-slate-800">Sağlık</option>
            <option value="education" className="bg-slate-800">Eğitim</option>
            <option value="other" className="bg-slate-800">Diğer</option>
          </select>
        </div>
      </div>
    </div>
  );
}
