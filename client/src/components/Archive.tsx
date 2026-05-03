import { useState, useEffect } from 'react';
import { X, Trash2, Eye, Search } from 'lucide-react';
import { ArchivedBook, getAllBooks, deleteBook, searchBooks } from '@/utils/archiveDB';

interface ArchiveProps {
  isOpen: boolean;
  onClose: () => void;
  onViewBook?: (book: ArchivedBook) => void;
}

export default function Archive({ isOpen, onClose, onViewBook }: ArchiveProps) {
  const [books, setBooks] = useState<ArchivedBook[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<ArchivedBook[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Load books on mount or when archive opens
  useEffect(() => {
    if (isOpen) {
      loadBooks();
    }
  }, [isOpen]);

  // Filter books when search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      filterBooks();
    } else {
      setFilteredBooks(books);
    }
  }, [searchQuery, books]);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const allBooks = await getAllBooks();
      setBooks(allBooks);
      setFilteredBooks(allBooks);
    } catch (error) {
      console.error('Failed to load books:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterBooks = async () => {
    try {
      const results = await searchBooks(searchQuery);
      setFilteredBooks(results);
    } catch (error) {
      console.error('Failed to search books:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBook(id);
      setBooks((prev) => prev.filter((book) => book.id !== id));
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete book:', error);
    }
  };

  const formatDate = (isoDate: string) => {
    const date = new Date(isoDate);
    const formatter = new Intl.DateTimeFormat('tr-TR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    return formatter.format(date);
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Archive Panel */}
      <div className="fixed top-0 right-0 h-screen w-full sm:w-96 bg-white shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-6 py-4 border-b-4 border-yellow-400 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">📚 Kitap Arşivim</h2>
            <p className="text-sm text-blue-100">{books.length} kitap kaydedildi</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-blue-700 rounded-lg transition-colors duration-200"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Kitap ara (başlık veya konu)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Books List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-gray-500">
              <p>Kitaplar yükleniyor...</p>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
              <p className="text-4xl mb-2">📭</p>
              <p className="text-gray-600 font-medium">
                {books.length === 0
                  ? 'Henüz kaydedilmiş kitap yok'
                  : 'Arama sonucu bulunamadı'}
              </p>
              {books.length === 0 && (
                <p className="text-sm text-gray-500 mt-2">İlk kitabınızı oluşturun</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredBooks.map((book) => (
                <div
                  key={book.id}
                  className="px-6 py-4 hover:bg-blue-50 transition-colors duration-200"
                >
                  {/* Book Card */}
                  <div className="mb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">
                          📖 {book.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatDate(book.createdAt)}
                        </p>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="text-xs text-gray-600 space-y-1 mb-3">
                      <p>
                        <span className="font-medium">Yaş Grubu:</span> {book.ageGroup}
                      </p>
                      <p>
                        <span className="font-medium">Dil:</span>{' '}
                        {book.language === 'tr'
                          ? 'Türkçe'
                          : book.language === 'en'
                            ? 'İngilizce'
                            : book.language}
                      </p>
                      <p>
                        <span className="font-medium">Kelime Sayısı:</span> {book.wordCount}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => onViewBook?.(book)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-lg text-xs font-medium transition-colors duration-200"
                      >
                        <Eye className="w-3 h-3" />
                        Görüntüle
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(book.id)}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-100 hover:bg-red-200 text-red-900 rounded-lg text-xs font-medium transition-colors duration-200"
                      >
                        <Trash2 className="w-3 h-3" />
                        Sil
                      </button>
                    </div>

                    {/* Delete Confirmation */}
                    {deleteConfirm === book.id && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-xs text-red-900 font-medium mb-2">
                          Bu kitabı silmek istediğinize emin misiniz?
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDelete(book.id)}
                            className="flex-1 px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded transition-colors duration-200"
                          >
                            Evet, Sil
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="flex-1 px-2 py-1 bg-gray-300 hover:bg-gray-400 text-gray-900 text-xs font-medium rounded transition-colors duration-200"
                          >
                            İptal
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
