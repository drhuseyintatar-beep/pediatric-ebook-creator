import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Download, Save, X, Megaphone } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { ArchivedBook, saveBook } from '@/utils/archiveDB';
import { calculateWordCount } from '@/utils/contentGenerator';
import PromoModal from './PromoModal';
import { trpc } from '@/lib/trpc';
import { BookPromo } from '@shared/types';

interface EbookViewerProps {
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
  const [currentPage, setCurrentPage] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pages, setPages] = useState<string[]>([]);
  const [promo, setPromo] = useState<BookPromo | null>(null);
  const [isPromoLoading, setIsPromoLoading] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const generatePromoMutation = trpc.promo.generate.useMutation();
  const exportPDFMutation = trpc.export.toPDF.useMutation();

  // Split content into pages
  useEffect(() => {
    const pageArray = content.split('---').map((page) => page.trim());
    setPages(pageArray);
  }, [content]);

  const handleSaveToArchive = async () => {
    try {
      setIsSaving(true);
      const wordCount = calculateWordCount(content);
      const book: ArchivedBook = {
        id: crypto.randomUUID(),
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
        createdAt: new Date().toISOString(),
        content,
        wordCount,
      };

      await saveBook(book);
      setIsSaved(true);
      onSave?.(book);

      // Reset saved state after 2 seconds
      setTimeout(() => setIsSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save book:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const result = await exportPDFMutation.mutateAsync({
        title,
        content,
        authorName: 'Uzm. Dr. Hüseyin TATAR',
      });
      
      // URL'den dosyayı indir
      const link = document.createElement('a');
      link.href = result.url;
      link.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('PDF indirme hatasi:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleGeneratePromo = async () => {
    try {
      setIsPromoLoading(true);
      const result = await generatePromoMutation.mutateAsync({
        title,
        subtitle: `${topic} - ${ageGroup} yaş grubu`,
        authorname: 'Uzm. Dr. Hüseyin TATAR',
        content,
        topic,
        ageGroup,
        language,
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
    } finally {
      setIsPromoLoading(false);
    }
  };

  const currentPageContent = pages[currentPage] || '';
  const totalPages = pages.length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-600 mt-1">
              Sayfa {currentPage + 1} / {totalPages}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`p-2 rounded-lg transition-colors duration-200 ${
                isDownloading
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'hover:bg-gray-100 text-gray-600'
              }`}
              title="PDF olarak indir"
            >
              <Download className="w-5 h-5" />
            </button>

            <button
              onClick={handleGeneratePromo}
              disabled={isPromoLoading}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                isPromoLoading
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-yellow-500 hover:bg-yellow-600 text-white'
              }`}
              title="Sosyal medya tanıtım metinleri oluştur"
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

            <button
              onClick={handleSaveToArchive}
              disabled={isSaving || isSaved}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                isSaved
                  ? 'bg-green-100 text-green-900'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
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

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-2xl mx-auto prose prose-sm max-w-none">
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
            disabled={currentPage === totalPages - 1}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Sonraki
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Promo Modal */}
      {promo && isPromoModalOpen && (
        <PromoModal
          promo={promo}
          bookTitle={title}
          onClose={() => setIsPromoModalOpen(false)}
        />
      )}
    </div>
  );
}
