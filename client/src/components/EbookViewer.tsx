import { useState, useMemo, useEffect, useCallback } from 'react';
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
  Pencil,
  Eye,
  Undo2,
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
import { reviewHash } from '@shared/review';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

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

const MAX_TITLE_CHARS = 300;

function formatDate(value: Date | string | null | undefined): string {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function EbookViewer({
  bookId: initialBookId,
  content: initialContent,
  title: initialTitle,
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
  const [createdAt] = useState(() => new Date().toISOString());

  // Düzenlenebilir sürüm ve en son kaydedilen sürüm
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [savedTitle, setSavedTitle] = useState(initialTitle);
  const [savedContent, setSavedContent] = useState(initialContent);
  const hasUnsavedEdits = title !== savedTitle || content !== savedContent;

  const [mode, setMode] = useState<'read' | 'edit'>('read');
  const [currentPage, setCurrentPage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [downloading, setDownloading] = useState<'pdf' | 'epub' | null>(null);
  const [promo, setPromo] = useState<BookPromo | null>(null);
  const [isPromoLoading, setIsPromoLoading] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'error' | 'info'; text: string } | null>(null);

  const utils = trpc.useUtils();
  const generatePromoMutation = trpc.promo.generate.useMutation();
  const exportPDFMutation = trpc.export.toPDF.useMutation();
  const exportEPUBMutation = trpc.export.toEPUB.useMutation();
  const saveArchiveMutation = trpc.archive.save.useMutation();
  const approveMutation = trpc.review.approve.useMutation();
  const revokeMutation = trpc.review.revoke.useMutation();

  // Onay durumu sunucudan okunur; yalnızca hekim için gerekli.
  const statusQuery = trpc.review.status.useQuery(
    { id: bookId },
    { enabled: isDoctor, retry: false, refetchOnWindowFocus: false }
  );
  const status = statusQuery.data;

  // Ekrandaki sürümün özeti; sunucudaki kayıtla karşılaştırmak için.
  const [currentHash, setCurrentHash] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    reviewHash(title, content).then((h) => {
      if (active) setCurrentHash(h);
    });
    return () => {
      active = false;
    };
  }, [title, content]);

  const inSyncWithServer = Boolean(status?.saved && currentHash && currentHash === status.savedHash);
  const approved = isDoctor && inSyncWithServer && Boolean(status?.reviewed);
  const approvalOutdated = isDoctor && Boolean(status?.reviewed) && !inSyncWithServer;

  // Sayfalar: [İçindekiler, ...bölümler, Önemli Uyarı] — PDF/EPUB ile aynı
  const pages = useMemo(() => assembleBook(content, lang), [content, lang]);
  const totalPages = pages.length;
  useEffect(() => {
    if (currentPage > totalPages - 1) setCurrentPage(Math.max(0, totalPages - 1));
  }, [currentPage, totalPages]);

  const buildBook = useCallback(
    (): ArchivedBook => ({
      id: bookId,
      title: title.trim(),
      topic,
      ageGroup,
      language: lang,
      style,
      complexity,
      visualLevel,
      contentLength,
      region,
      childName,
      createdAt,
      content,
      wordCount: calculateWordCount(content),
    }),
    [bookId, title, topic, ageGroup, lang, style, complexity, visualLevel, contentLength, region, childName, createdAt, content]
  );

  const validate = (): boolean => {
    if (!title.trim()) {
      setNotice({ type: 'error', text: 'Başlık boş olamaz.' });
      return false;
    }
    if (!content.trim()) {
      setNotice({ type: 'error', text: 'Metin boş olamaz.' });
      return false;
    }
    return true;
  };

  const markSaved = (book: ArchivedBook) => {
    setTitle(book.title);
    setSavedTitle(book.title);
    setSavedContent(book.content);
  };

  const handleSaveToArchive = async () => {
    if (!validate()) return;
    try {
      setIsSaving(true);
      setNotice(null);
      const book = buildBook();

      // Tarayıcı arşivi her zaman; sunucu arşivi giriş yapılmışsa (cihazlar arası).
      await saveBook(book);
      if (isAuthenticated) {
        try {
          await saveArchiveMutation.mutateAsync({ ...book, language: lang });
          if (isDoctor) await utils.review.status.invalidate({ id: bookId });
        } catch (error) {
          console.warn('Sunucu arşivine kaydedilemedi:', error);
          setNotice({
            type: 'info',
            text: 'Kitap bu cihaza kaydedildi; sunucu arşivine kaydedilemedi.',
          });
        }
      }
      markSaved(book);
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

  const handleApprove = async () => {
    setConfirmApproveOpen(false);
    if (!validate()) return;
    try {
      setNotice(null);
      const book = buildBook();
      const result = await approveMutation.mutateAsync({ ...book, language: lang });
      await saveBook(book);
      markSaved(book);
      utils.review.status.setData({ id: bookId }, result);
      setMode('read');
      onSave?.(book);
    } catch (error) {
      console.error('Onaylanamadı:', error);
      setNotice({ type: 'error', text: describeError(error, 'Onay kaydedilemedi. Lütfen tekrar deneyin.') });
    }
  };

  const handleRevoke = async () => {
    try {
      setNotice(null);
      await revokeMutation.mutateAsync({ id: bookId });
      await utils.review.status.invalidate({ id: bookId });
      setNotice({ type: 'info', text: 'Onay geri alındı. İndirilen dosyalar taslak olarak işaretlenecek.' });
    } catch (error) {
      setNotice({ type: 'error', text: describeError(error, 'Onay geri alınamadı.') });
    }
  };

  const handleDownload = async (format: 'pdf' | 'epub') => {
    try {
      setDownloading(format);
      setNotice(null);
      // Hekim adı, sunucudaki onaylı sürümle birebir aynıysa sunucu tarafından eklenir.
      const input = { bookId, title: title.trim(), content, language: lang };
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
        bookId,
        title: title.trim(),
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

  const requestClose = () => {
    if (hasUnsavedEdits) setConfirmCloseOpen(true);
    else onClose?.();
  };

  const currentPageContent = pages[currentPage]?.markdown ?? '';
  const wordCount = useMemo(() => calculateWordCount(content), [content]);
  const busy = approveMutation.isPending || revokeMutation.isPending;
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
            <h2 className="text-2xl font-bold text-gray-900 truncate">{title || 'Başlıksız'}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {mode === 'edit'
                ? `${wordCount.toLocaleString('tr-TR')} kelime${hasUnsavedEdits ? ' · kaydedilmedi' : ''}`
                : `Sayfa ${currentPage + 1} / ${totalPages}`}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {isDoctor && (
              <button
                onClick={() => setMode(mode === 'edit' ? 'read' : 'edit')}
                className={iconButton(false)}
                title={mode === 'edit' ? 'Sayfa görünümüne dön' : 'Başlığı ve metni düzenle'}
              >
                {mode === 'edit' ? <Eye className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                {mode === 'edit' ? 'Önizle' : 'Düzenle'}
              </button>
            )}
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
                    : 'Tanıtım için önce bu sürümü onaylayın'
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
                  <span>{hasUnsavedEdits ? 'Değişiklikleri Kaydet' : 'Arşive Kaydet'}</span>
                </>
              )}
            </button>

            <button
              onClick={requestClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              title="Kapat"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Hekim onayı durumu */}
        {isDoctor ? (
          approved ? (
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 text-sm bg-green-50 border-b border-green-200 text-green-900">
              <span className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  <strong>Onaylandı</strong>
                  {status?.reviewedAt ? ` · ${formatDate(status.reviewedAt)}` : ''}. Bu sürüm{' '}
                  <strong>{DEFAULT_AUTHOR}</strong> adıyla indirilir. Metinde yapılacak her değişiklik onayı
                  kaldırır.
                </span>
              </span>
              <button
                onClick={handleRevoke}
                disabled={busy}
                className="inline-flex items-center gap-1 text-green-900 underline disabled:opacity-50"
              >
                <Undo2 className="w-4 h-4" /> Onayı geri al
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 text-sm bg-amber-50 border-b border-amber-200 text-amber-900">
              <span className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  {approvalOutdated ? (
                    <>
                      <strong>Onaydan sonra değiştirildi.</strong> Bu sürüm için yeniden onay gerekiyor.
                    </>
                  ) : (
                    <>
                      <strong>Hekim onayı bekliyor.</strong> Metni okuyup gerekirse düzenleyin, sonra onaylayın.
                    </>
                  )}
                  <span className="block text-xs mt-1">
                    Onaysız indirilen dosyalar "hekim onayı bekleyen taslak" olarak işaretlenir; tanıtım metni
                    oluşturulamaz.
                  </span>
                </span>
              </span>
              <button
                onClick={() => setConfirmApproveOpen(true)}
                disabled={busy || statusQuery.isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium disabled:opacity-50"
              >
                <ShieldCheck className="w-4 h-4" />
                {approveMutation.isPending ? 'Onaylanıyor…' : 'Okudum, onaylıyorum'}
              </button>
            </div>
          )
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

        {mode === 'edit' ? (
          /* Düzenleme alanı */
          <div className="flex-1 overflow-hidden flex flex-col gap-3 px-6 py-4">
            <label className="text-sm font-medium text-gray-700" htmlFor="book-title">
              Başlık
            </label>
            <input
              id="book-title"
              value={title}
              maxLength={MAX_TITLE_CHARS}
              onChange={(e) => setTitle(e.target.value)}
              dir={rtl ? 'rtl' : 'ltr'}
              lang={lang}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex items-baseline justify-between">
              <label className="text-sm font-medium text-gray-700" htmlFor="book-content">
                Metin
              </label>
              <span className="text-xs text-gray-500">
                Markdown: <code># Bölüm</code>, <code>## Alt başlık</code>, <code>**kalın**</code>,{' '}
                <code>- madde</code>
              </span>
            </div>
            <textarea
              id="book-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              dir={rtl ? 'rtl' : 'ltr'}
              lang={lang}
              spellCheck
              className="flex-1 w-full min-h-0 px-3 py-2 border border-gray-300 rounded-lg font-mono text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        ) : (
          <>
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
          </>
        )}
      </div>

      {/* Onay teyidi */}
      <AlertDialog open={confirmApproveOpen} onOpenChange={setConfirmApproveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Bu sürümü onaylıyor musunuz?</AlertDialogTitle>
            <AlertDialogDescription>
              "{title.trim()}" başlıklı kitabın ekrandaki metnini baştan sona okudum, tıbbi doğruluğunu
              kontrol ettim ve <strong>{DEFAULT_AUTHOR}</strong> adıyla yayımlanmasını onaylıyorum. Metin
              kaydedilecek ve onay bu sürüme bağlanacak; sonradan yapılan her değişiklik onayı kaldırır.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={handleApprove} className="bg-green-600 hover:bg-green-700">
              Onaylıyorum
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Kaydedilmemiş değişiklik uyarısı */}
      <AlertDialog open={confirmCloseOpen} onOpenChange={setConfirmCloseOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Kaydedilmemiş değişiklikler var</AlertDialogTitle>
            <AlertDialogDescription>
              Kapatırsanız başlık ve metinde yaptığınız değişiklikler kaybolur.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Düzenlemeye dön</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmCloseOpen(false);
                onClose?.();
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Değişiklikleri at ve kapat
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Promo Modal */}
      {promo && isPromoModalOpen && (
        <PromoModal promo={promo} bookTitle={title} onClose={() => setIsPromoModalOpen(false)} />
      )}
    </div>
  );
}
