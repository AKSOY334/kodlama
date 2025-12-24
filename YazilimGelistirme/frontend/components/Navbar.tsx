'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!user) return null;

  const navLinks = [
    { href: '/dashboard', label: '📊 Dashboard', icon: '📊' },
    { href: '/tasks/new', label: '➕ Yeni Görev', icon: '➕' },
    { href: '/statistics', label: '📈 İstatistikler', icon: '📈' },
  ];

  if (user.role === 'admin') {
    navLinks.push({ href: '/admin/dashboard', label: '🛠️ Yönetim Paneli', icon: '🛠️' });
  }

  return (
    <nav className={`sticky top-0 z-50 shadow-lg shadow-purple-900/20 animate-slideDown transition-all duration-300 ${scrolled
        ? 'bg-slate-800/95 backdrop-blur-xl border-b border-slate-700/80'
        : 'bg-slate-800/40 backdrop-blur-md border-b border-slate-700/30'
      }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="flex items-center group">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/40 transform group-hover:scale-110 transition-transform duration-300">
                <span className="text-lg font-black text-white">✓</span>
              </div>
              <span className="ml-3 text-xl font-black bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                TaskApp
              </span>
            </Link>
            <div className="hidden sm:flex sm:space-x-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${pathname === link.href
                      ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-300 shadow-lg shadow-cyan-500/20 border border-cyan-500/30'
                      : 'text-gray-300 hover:bg-slate-700/50 hover:text-white'
                    }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <span className="text-sm text-gray-400">
                Merhaba, <span className="font-bold text-transparent bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text">{user.name}</span>
              </span>
            </div>
            <button
              onClick={logout}
              className="relative overflow-hidden group px-5 py-2 rounded-lg font-semibold transition-all duration-300"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-pink-600 rounded-lg"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-500 transform -translate-x-full group-hover:translate-x-full"></div>
              <span className="relative text-white font-bold text-sm">Çıkış</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div className="sm:hidden border-t border-slate-700/50">
        <div className="px-2 pt-2 pb-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-3 py-2 text-base font-semibold rounded-lg transition-all ${pathname === link.href
                  ? 'bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-gray-300 hover:bg-slate-700/50 hover:text-white'
                }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
