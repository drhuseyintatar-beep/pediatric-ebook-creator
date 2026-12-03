import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  BookOpen,
  Save,
  X,
  Megaphone,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { Streamdown } from 'streamdown';
import { ArchivedBook, saveBook } from '@/utils/archiveDB';
import { calculateWordCount } from '@/utils/contentGenerator';
import PromoModal from './PromoModal';
import { trpc } from '@/lib/trpc';
import { describeError } from '@/lib/errors';
import { useAuth } from '@/_core/hooks/useAuth';
import { BookPromo } from '@shared/types';
import { assembleBook, isRtl, normalizeLanguage, DEFAULT_AUTHOR } from '@shared/ebook';

interface EbookViewerProps {
  /** Arşivden açılan kitabın kimliği; yeni kitaplarda boş bırakılır. */
  bookId?: string;
  content: string;
  title: string;
  topic: string;
  ageGroup: string;
  language: string;
  style: string;
  complexity: string;
  visualLevel: string;
  contentLength: string;
  region: string;
  childName?: string;
  onClose?: () => void;
  onSave?: (book: ArchivedBook) => void;
}

export default function EbookViewer({
  bookId: initialBookId,
  content,
  title,
  topic,
  ageGroup,
  language,
  style,
  complexity,
  visualLevel,
  contentLength,
  region,
  childName,
  onClose,
  onSave,
}: EbookViewerProps) {
  const { user, isAuthenticated } = useAuth();
  const isDoctor = user?.role === 'admin';
  const lang = normalizeLanguage(language);
  const rtl = isRtl(lang);

  const [bookId] = useState(() => initialBookId ?? crypto.randomUUID());
  const [currentPage, setCurrentPage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [downloading, setDownloading] = useState<'pdf' | 'epub' | null>(null);
  const [promo, setPromo] = useState<BookPromo | null>(null);
  const [isPromoLoading, setIsPromoLoading] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  const generatePromoMutation = trpc.promo.generate.useMutation();
  const exportPDFMutation = trpc.export.toPDF.useMutation();
  const exportEPUBMutation = trpc.export.toEPUB.useMutation();
  const saveArchiveMutation = trpc.archive.save.useMutation();

  // Sayfalar: [İçindekiler, ...bölümler, Önemli Uyarı] — PDF/EPUB ile aynı
  const pages = useMemo(() => assembleBook(content, lang), [content, lang]);
  const approved = isDoctor && reviewConfirmed;

  const handleSaveToArchive = async () => {
    try {
      setIsSaving(true);
      setNotice(null);
      const book: ArchivedBook = {
        id: bookId,
        title,
        topic,
        ageGroup,
        language: lang,
        style,
        complexity,
        visualLevel,
        contentLength,
        region,
        childName,
        createdAt: new Date().toISOString(),
        content,
        wordCount: calculateWordCount(content),
      };

      // Tarayıcı arşivi her zaman; sunucu arşivi giriş yapılmışsa (cihazlar arası).
      await saveBook(book);
      if (isAuthenticated) {
        try {
          await saveArchiveMutation.mutateAsync({ ...book, language: lang });
        } catch (error) {
          console.warn('Sunucu arşivine kaydedilemedi:', error);
          setNotice({
            type: 'info',
            text: 'Kitap bu cihaza kaydedildi; sunucu arşivine kaydedilemedi.',
          });
        }
      }
      setIsSaved(true);
      onSave?.(book);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save book:', error);
      setNotice({ type: 'error', text: 'Kitap kaydedilemedi.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = async (format: 'pdf' | 'epub') => {
    try {
      setDownloading(format);
      setNotice(null);
      const input = {
        bookId,
        title,
        content,
        language: lang,
        medicalReviewConfirmed: approved,
      };
      const result =
        format === 'pdf'
          ? await exportPDFMutation.mutateAsync(input)
          : await exportEPUBMutation.mutateAsync(input);

      const link = document.createElement('a');
      link.href = result.url;
      link.download = result.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error(`${format} indirme hatası:`, error);
      setNotice({
        type: 'error',
        text: describeError(error, `${format.toUpperCase()} oluşturulamadı. Lütfen tekrar deneyin.`),
      });
    } finally {
      setDownloading(null);
    }
  };

  const handleGeneratePromo = async () => {
    if (!approved) return;
    try {
      setIsPromoLoading(true);
      setNotice(null);
      const result = await generatePromoMutation.mutateAsync({
        title,
        subtitle: `${topic} - ${ageGroup}`,
        content,
        topic,
        ageGroup,
        language: lang,
        style,
        complexity,
        visualLevel,
        contentLength,
        region,
        medicalReviewConfirmed: true,
      });
      setPromo(result);
      setIsPromoModalOpen(true);
    } catch (error) {
      console.error('Tanıtım oluşturulamadı:', error);
      setNotice({ type: 'error', text: describeError(error, 'Tanıtım oluşturulamadı.') });
    } finally {
      setIsPromoLoading(false);
    }
  };

  const currentPageContent = pages[currentPage]?.markdown ?? '';
  const totalPages = pages.length;
  const iconButton = (disabled: boolean) =>
    `flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors duration-200 ${
      disabled
        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
        : 'hover:bg-gray-100 text-gray-700 border border-gray-200'
    }`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-gray-200">
          <div className="flex-1 min-w-0" dir={rtl ? 'rtl' : 'ltr'} lang={lang}>
            <h2 className="text-2xl font-bold text-gray-900 truncate">{title}</h2>
            <p className="text-sm text-gray-600 mt-1">
              Sayfa {currentPage + 1} / {totalPages}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {!rtl && (
              <button
                onClick={() => handleDownload('pdf')}
                disabled={downloading !== null}
                className={iconButton(downloading !== null)}
                title="PDF olarak indir"
              >
                <FileText className="w-4 h-4" />
                {downloading === 'pdf' ? '...' : 'PDF'}
              </button>
            )}
            <button
              onClick={() => handleDownload('epub')}
              disabled={downloading !== null}
              className={iconButton(downloading !== null)}
              title={rtl ? 'Arapça kitaplar EPUB olarak indirilir' : 'EPUB olarak indir'}
            >
              <BookOpen className="w-4 h-4" />
              {downloading === 'epub' ? '...' : 'EPUB'}
            </button>

            {isDoctor && (
              <button
                onClick={handleGeneratePromo}
                disabled={isPromoLoading || !approved}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                  isPromoLoading || !approved
                    ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    : 'bg-yellow-500 hover:bg-yellow-600 text-white'
                }`}
                title={
                  approved
                    ? 'Sosyal medya tanıtım metinleri oluştur'
                    : 'Tanıtım için önce içeriği onaylayın'
                }
              >
                {isPromoLoading ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Hazırlanıyor...</span>
                  </>
                ) : (
                  <>
                    <Megaphone className="w-4 h-4" />
                    <span>Tanıtım Oluştur</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={handleSaveToArchive}
              disabled={isSaving || isSaved}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                isSaved ? 'bg-green-100 text-green-900' : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isSaved ? (
                <>
                  <span>✅</span>
                  <span>Kaydedildi</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Arşive Kaydet</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Kapat"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Medical review status */}
        {isDoctor ? (
          <label
            className={`flex items-start gap-3 px-6 py-3 text-sm border-b cursor-pointer ${
              reviewConfirmed
                ? 'bg-green-50 border-green-200 text-green-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <input
              type="checkbox"
              className="mt-1"
              checked={reviewConfirmed}
              onChange={(e) => setReviewConfirmed(e.target.checked)}
            />
            <span>
              {reviewConfirmed ? (
                <ShieldCheck className="inline w-4 h-4 mr-1" />
              ) : (
                <AlertTriangle className="inline w-4 h-4 mr-1" />
              )}
              İçeriği baştan sona okudum, tıbbi doğruluğunu ve kaynaklarını kontrol ettim;{' '}
              <strong>{DEFAULT_AUTHOR}</strong> adıyla yayımlanmasını onaylıyorum.
              {!reviewConfirmed && (
                <span className="block text-xs mt-1">
                  Onay verilmeden indirilen dosyalar "hekim onayı bekleyen taslak" olarak işaretlenir;
                  tanıtım metni oluşturulamaz.
                </span>
              )}
            </span>
          </label>
        ) : (
          <div className="flex items-start gap-2 px-6 py-3 text-sm bg-amber-50 border-b border-amber-200 text-amber-900">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>
              Bu içerik yapay zekâ tarafından hazırlanmış bir taslaktır ve hekim onayından geçmemiştir.
              Çocuğunuzun sağlığıyla ilgili kararlar için çocuk doktorunuza danışın.
            </span>
          </div>
        )}

        {notice && (
          <div
            className={`px-6 py-2 text-sm border-b ${
              notice.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}
            role="alert"
          >
            {notice.text}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div
            className="max-w-2xl mx-auto prose prose-sm max-w-none"
            dir={rtl ? 'rtl' : 'ltr'}
            lang={lang}
          >
            <Streamdown>{currentPageContent}</Streamdown>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
            disabled={currentPage === 0}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Önceki
          </button>

          <div className="text-sm text-gray-600">
            {currentPage + 1} / {totalPages}
          </div>

          <button
            onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
            disabled={currentPage >= totalPages - 1}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Sonraki
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Promo Modal */}
      {promo && isPromoModalOpen && (
        <PromoModal promo={promo} bookTitle={title} onClose={() => setIsPromoModalOpen(false)} />
      )}
    </div>
  );
}
