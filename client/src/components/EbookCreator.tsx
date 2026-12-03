import { useState, useCallback } from 'react';
import { Loader2, X } from 'lucide-react';
import EbookViewer from './EbookViewer';
import { ContentGenerationParams } from '@/utils/contentGenerator';
import { ArchivedBook } from '@/utils/archiveDB';
import { trpc } from '@/lib/trpc';
import { describeError } from '@/lib/errors';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { normalizeLanguage } from '@shared/ebook';

interface EbookCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  initialFilters?: ContentGenerationParams;
  initialTopic?: string;
  onBookCreated?: (book: ArchivedBook) => void;
}

export default function EbookCreator({
  isOpen,
  onClose,
  initialFilters,
  initialTopic,
  onBookCreated,
}: EbookCreatorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [generatedTitle, setGeneratedTitle] = useState<string>('');
  const [topic, setTopic] = useState(initialTopic || '');
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const loginConfigured = Boolean(
    import.meta.env.VITE_OAUTH_PORTAL_URL && import.meta.env.VITE_APP_ID
  );

  const defaultFilters: ContentGenerationParams = {
    topic: '',
    language: 'tr',
    style: 'warm',
    ageGroup: '0-1',
    complexity: 'intermediate',
    contentLength: 'medium',
    visualLevel: 'balanced',
    region: 'tr',
    ...initialFilters,
  };

  const [filters, setFilters] = useState<ContentGenerationParams>(defaultFilters);
  const generateContentMutation = trpc.content.generate.useMutation();

  const handleGenerateEbook = useCallback(async () => {
    if (!topic.trim()) {
      setError('Lütfen bir konu girin');
      return;
    }

    try {
      setIsGenerating(true);
      setError(null);

      // Gerçek AI API'yi çağır
      const result = await generateContentMutation.mutateAsync({
        topic,
        language: normalizeLanguage(filters.language),
        region: filters.region,
        style: filters.style,
        ageGroup: filters.ageGroup,
        complexity: filters.complexity,
        contentLength: filters.contentLength,
      });

      setGeneratedContent(result.content);
      setGeneratedTitle(result.title);
    } catch (err) {
      setError(
        describeError(err, 'E-kitap oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.')
      );
      console.error('Error generating e-book:', err);
    } finally {
      setIsGenerating(false);
    }
  }, [topic, filters, generateContentMutation]);

  const handleBookSaved = useCallback(
    (book: ArchivedBook) => {
      onBookCreated?.(book);
    },
    [onBookCreated]
  );

  if (!isOpen) return null;

  // Show e-book viewer if content is generated
  if (generatedContent) {
    return (
      <EbookViewer
        content={generatedContent}
        title={generatedTitle}
        topic={topic}
        ageGroup={filters.ageGroup}
        language={filters.language}
        style={filters.style}
        complexity={filters.complexity}
        visualLevel={filters.visualLevel}
        contentLength={filters.contentLength}
        region={filters.region}
        childName={filters.childName}
        onClose={() => {
          setGeneratedContent(null);
          setGeneratedTitle('');
          onClose();
        }}
        onSave={handleBookSaved}
      />
    );
  }

  // Show creator form
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Creator Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-blue-900 to-blue-800 text-white px-6 py-4 flex items-center justify-between border-b-4 border-yellow-400">
            <h2 className="text-2xl font-bold">📖 E-Kitap Oluştur</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-blue-700 rounded-lg transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Topic Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🎯 Konu (Zorunlu)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setError(null);
                }}
                placeholder="örn. Kolik, Emzirme Teknikleri, Uyku Eğitimi..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🌐 Dil
              </label>
              <select
                value={filters.language}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, language: e.target.value }))
                }
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="tr">Türkçe</option>
                <option value="en">English</option>
                <option value="de">Deutsch</option>
                <option value="ar">العربية</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
              </select>
            </div>

            {/* Style */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                💭 Tarz
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'warm', label: '💗 Sıcak & Şefkatli' },
                  { value: 'scientific', label: '🔬 Bilimsel & Net' },
                  { value: 'simple', label: '✨ Çok Sade' },
                  { value: 'professional', label: '📋 Profesyonel' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, style: option.value as any }))
                    }
                    className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      filters.style === option.value
                        ? 'bg-blue-600 text-white border-2 border-blue-700'
                        : 'bg-gray-100 text-gray-900 border-2 border-gray-200 hover:border-blue-400'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Age Group */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                👶 Yaş Grubu
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: '0-1', label: '🍼 0-1 ay' },
                  { value: '1-6', label: '🌱 1-6 ay' },
                  { value: '6-12', label: '🧸 6-12 ay' },
                  { value: '1-3', label: '🚶 1-3 yaş' },
                  { value: '3-6', label: '🎨 3-6 yaş' },
                  { value: 'all', label: '👨‍👩‍👧 Tüm yaşlar' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, ageGroup: option.value }))
                    }
                    className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      filters.ageGroup === option.value
                        ? 'bg-blue-600 text-white border-2 border-blue-700'
                        : 'bg-gray-100 text-gray-900 border-2 border-gray-200 hover:border-blue-400'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Complexity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                🔬 Karmaşıklık
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'basic', label: 'Basit' },
                  { value: 'intermediate', label: 'Orta' },
                  { value: 'advanced', label: 'İleri' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, complexity: option.value as any }))
                    }
                    className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      filters.complexity === option.value
                        ? 'bg-blue-600 text-white border-2 border-blue-700'
                        : 'bg-gray-100 text-gray-900 border-2 border-gray-200 hover:border-blue-400'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Length */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                📄 Yazı Uzunluğu
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'short', label: 'Kısa' },
                  { value: 'medium', label: 'Orta' },
                  { value: 'long', label: 'Uzun' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, contentLength: option.value as any }))
                    }
                    className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      filters.contentLength === option.value
                        ? 'bg-blue-600 text-white border-2 border-blue-700'
                        : 'bg-gray-100 text-gray-900 border-2 border-gray-200 hover:border-blue-400'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                🎨 Görsel Seviye
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'minimal', label: 'Minimal' },
                  { value: 'balanced', label: 'Dengeli' },
                  { value: 'rich', label: 'Zengin' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, visualLevel: option.value as any }))
                    }
                    className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                      filters.visualLevel === option.value
                        ? 'bg-blue-600 text-white border-2 border-blue-700'
                        : 'bg-gray-100 text-gray-900 border-2 border-gray-200 hover:border-blue-400'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Giriş gerekli */}
            {!isAuthenticated && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
                <p className="font-medium">E-kitap oluşturmak için giriş yapmanız gerekiyor.</p>
                {loginConfigured ? (
                  <a href={getLoginUrl()} className="inline-block mt-2 font-semibold underline">
                    Giriş yap →
                  </a>
                ) : (
                  <p className="mt-1 text-xs">
                    Giriş sistemi yapılandırılmamış (VITE_OAUTH_PORTAL_URL / VITE_APP_ID eksik).
                  </p>
                )}
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-900 font-medium">{error}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleGenerateEbook}
                disabled={isGenerating || !topic.trim() || !isAuthenticated}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Oluşturuluyor...
                  </>
                ) : (
                  <>
                    📖 E-Kitap Oluştur
                  </>
                )}
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-bold rounded-lg transition-colors duration-200"
              >
                İptal
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
