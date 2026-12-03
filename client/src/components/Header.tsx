import { useState, useEffect } from 'react';
import { BookOpen, Archive, Moon, Sun, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { isAuthConfigured } from '@/lib/supabase';
import { useTheme } from '@/contexts/ThemeContext';

interface HeaderProps {
  bookCount?: number;
  onArchiveClick?: () => void;
}

export default function Header({ bookCount = 0, onArchiveClick }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">PediBook AI</h1>
              <p className="text-xs text-gray-500">E-Kitap Oluşturucu</p>
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Archive Button */}
            <button
              onClick={onArchiveClick}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 font-medium transition-colors duration-200 text-sm"
            >
              <Archive className="w-4 h-4" />
              📚 Arşivim
              {bookCount > 0 && (
                <span className="ml-1 inline-flex items-center justify-center w-5 h-5 text-xs font-bold bg-yellow-400 text-blue-900 rounded-full">
                  {bookCount}
                </span>
              )}
            </button>

            {/* Giriş / çıkış */}
            {isAuthConfigured && (isAuthenticated ? (
              <button
                onClick={() => void logout()}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm transition-colors duration-200"
                title={user?.email ?? undefined}
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Çıkış</span>
              </button>
            ) : (
              <a
                href={getLoginUrl()}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 text-gray-700 text-sm transition-colors duration-200"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Giriş</span>
              </a>
            ))}

            {/* Theme Toggle */}
            {isMounted && (
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors duration-200"
                title={`${theme === 'dark' ? 'Açık' : 'Koyu'} moda geç`}
              >
                {theme === 'dark' ? (
                  <Sun className="w-5 h-5" />
                ) : (
                  <Moon className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
