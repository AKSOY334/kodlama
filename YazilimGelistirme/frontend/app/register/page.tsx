'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Şifreler eşleşmiyor');
      return;
    }

    if (password.length < 6) {
      setError('Şifre en az 6 karakter olmalıdır');
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
    } catch (error) {
      // Error is handled in AuthContext with toast
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 px-4 py-8 overflow-hidden">
      {/* Background animated elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Header */}
        <div className="text-center mb-8 space-y-3">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/50 transform hover:scale-110 transition-transform duration-300">
              <span className="text-2xl font-black text-white">✓</span>
            </div>
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            TaskApp
          </h1>
          <p className="text-base text-gray-300 font-medium">Görevlerinizi kolayca yönetin</p>
        </div>

        {/* Card */}
        <div className="relative group">
          {/* Gradient border animation */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-400 rounded-2xl blur opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse"></div>
          
          <div className="relative bg-slate-800 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent mb-8 text-center">
              Kayıt Ol
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Input */}
              <div className="group/input">
                <label className="block text-sm font-semibold text-gray-200 mb-2">Ad Soyad</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  required
                  disabled={loading}
                  className="w-full bg-slate-700/50 border border-slate-600 hover:border-cyan-400/70 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 text-white placeholder-gray-500 transition-all duration-300 rounded-lg px-4 py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              {/* Email Input */}
              <div className="group/input">
                <label className="block text-sm font-semibold text-gray-200 mb-2">E-posta</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  required
                  disabled={loading}
                  className="w-full bg-slate-700/50 border border-slate-600 hover:border-purple-400/70 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/30 text-white placeholder-gray-500 transition-all duration-300 rounded-lg px-4 py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              {/* Password Input */}
              <div className="group/input">
                <label className="block text-sm font-semibold text-gray-200 mb-2">Şifre</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  className="w-full bg-slate-700/50 border border-slate-600 hover:border-pink-400/70 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 text-white placeholder-gray-500 transition-all duration-300 rounded-lg px-4 py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              {/* Confirm Password Input */}
              <div className="group/input">
                <label className="block text-sm font-semibold text-gray-200 mb-2">Şifre Tekrar</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={loading}
                  className="w-full bg-slate-700/50 border border-slate-600 hover:border-pink-400/70 focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30 text-white placeholder-gray-500 transition-all duration-300 rounded-lg px-4 py-3 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {error && (
                  <p className="mt-2 text-sm text-red-400">{error}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full relative group/btn mt-8 overflow-hidden rounded-lg"
              >
                {/* Button gradient background */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-lg"></div>
                
                {/* Button shine effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover/btn:opacity-20 transition-opacity duration-500 transform -translate-x-full group-hover/btn:translate-x-full"></div>

                {/* Button content */}
                <div className="relative bg-slate-800 rounded-lg px-6 py-3.5 group-hover/btn:bg-slate-700/80 transition-all duration-300 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <span className="inline-block animate-spin text-lg">⚙️</span>
                      <span className="font-bold text-base bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                        Kayıt yapılıyor...
                      </span>
                    </>
                  ) : (
                    <span className="font-bold text-lg bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
                      Kayıt Ol
                    </span>
                  )}
                </div>

                {/* Button hover glow */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400/40 to-pink-400/40 rounded-lg blur opacity-0 group-hover/btn:opacity-60 -z-10 transition duration-500"></div>
              </button>
            </form>

            {/* Divider */}
            <div className="relative mt-8 mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-600/50"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 text-gray-400 bg-slate-800">veya</span>
              </div>
            </div>

            {/* Login Link */}
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-300">
                Zaten hesabınız var mı?{' '}
                <Link
                  href="/login"
                  className="relative group/link font-bold text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text hover:from-purple-400 hover:to-pink-400 transition-all duration-300"
                >
                  Giriş Yap
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 to-purple-400 group-hover/link:w-full transition-all duration-300"></span>
                </Link>
              </p>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center mt-8 text-xs text-gray-400">
          <p>© 2025 TaskApp. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </div>
  );
}
