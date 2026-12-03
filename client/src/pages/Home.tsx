import { useState, useCallback, useEffect } from 'react';
import { useAuth } from "@/_core/hooks/useAuth";
import Header from '@/components/Header';
import Dashboard from '@/components/Dashboard';
import Archive from '@/components/Archive';
import EbookCreator from '@/components/EbookCreator';
import EbookViewer from '@/components/EbookViewer';
import { ToastContainer, useToast } from '@/components/Toast';
import { ArchivedBook, getBookCount } from '@/utils/archiveDB';
import { ContentGenerationParams } from '@/utils/contentGenerator';
import { getLoginUrl } from "@/const";

/**
 * Home Page - Main entry point for PediBook AI
 * Combines Header, Dashboard, Archive, and EbookCreator components
 * Integrated with backend authentication
 */
export default function Home() {
  // Auth state from backend
  const { user, loading, isAuthenticated, logout } = useAuth();

  // PediBook state management
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [creatorFilters, setCreatorFilters] = useState<ContentGenerationParams | undefined>();
  const [creatorTopic, setCreatorTopic] = useState<string | undefined>();
  const [bookCount, setBookCount] = useState(0);
  const [selectedBook, setSelectedBook] = useState<ArchivedBook | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  // Load book count from IndexedDB on mount
  useEffect(() => {
    const loadBookCount = async () => {
      try {
        const count = await getBookCount();
        setBookCount(count);
      } catch (error) {
        console.error('Failed to load book count:', error);
      }
    };
    loadBookCount();
  }, []);

  const handleCreateEbook = useCallback((filters: ContentGenerationParams, topic: string) => {
    setCreatorFilters(filters);
    setCreatorTopic(topic);
    setCreatorOpen(true);
  }, []);

  const handleViewBook = useCallback((book: ArchivedBook) => {
    setSelectedBook(book);
    setArchiveOpen(false);
    addToast(`Kitap açılıyor: ${book.title}`, 'info');
  }, [addToast]);

  const handleBookCreated = useCallback((book: ArchivedBook) => {
    setBookCount((prev) => prev + 1);
    addToast('✅ Kitap arşive kaydedildi!', 'success');
  }, [addToast]);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mb-4"></div>
          <p className="text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  // Render selected book viewer if a book is selected
  if (selectedBook) {
    return (
      <div className="min-h-screen bg-white">
        <Header
          bookCount={bookCount}
          onArchiveClick={() => setArchiveOpen(true)}
        />
        <EbookViewer
          bookId={selectedBook.id}
          content={selectedBook.content}
          title={selectedBook.title}
          topic={selectedBook.topic}
          ageGroup={selectedBook.ageGroup}
          language={selectedBook.language}
          style={selectedBook.style}
          complexity={selectedBook.complexity}
          visualLevel={selectedBook.visualLevel}
          contentLength={selectedBook.contentLength}
          region={selectedBook.region}
          childName={selectedBook.childName}
          onClose={() => {
            setSelectedBook(null);
            setArchiveOpen(true);
          }}
        />
        <Archive
          isOpen={archiveOpen}
          onClose={() => setArchiveOpen(false)}
          onViewBook={handleViewBook}
        />
        <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header
        bookCount={bookCount}
        onArchiveClick={() => setArchiveOpen(true)}
      />

      {/* Main Content */}
      <main>
        <Dashboard onCreateEbook={handleCreateEbook} />
      </main>

      {/* Archive Panel */}
      <Archive
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        onViewBook={handleViewBook}
      />

      {/* E-Book Creator */}
      <EbookCreator
        isOpen={creatorOpen}
        onClose={() => setCreatorOpen(false)}
        initialFilters={creatorFilters}
        initialTopic={creatorTopic}
        onBookCreated={handleBookCreated}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
}
