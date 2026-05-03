/**
 * IndexedDB Archive Database Utilities
 * Manages persistent storage of generated e-books in the browser
 */

export interface ArchivedBook {
  id: string;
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
  createdAt: string;
  content: string;
  wordCount: number;
}

const DB_NAME = 'PediatricEbookDB';
const STORE_NAME = 'books';
const DB_VERSION = 1;

/**
 * Opens or creates the IndexedDB database
 */
export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('language', 'language', { unique: false });
        store.createIndex('ageGroup', 'ageGroup', { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/**
 * Saves a book to the archive
 */
export async function saveBook(book: ArchivedBook): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.put(book);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Retrieves all books from the archive (sorted by creation date, newest first)
 */
export async function getAllBooks(): Promise<ArchivedBook[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('createdAt');
    const req = index.getAll();

    req.onsuccess = () => {
      const books = (req.result as ArchivedBook[]).reverse();
      resolve(books);
    };
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Retrieves a single book by ID
 */
export async function getBookById(id: string): Promise<ArchivedBook | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);

    req.onsuccess = () => resolve(req.result as ArchivedBook | undefined);
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Deletes a book from the archive
 */
export async function deleteBook(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(id);

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Searches books by title or topic (case-insensitive)
 */
export async function searchBooks(query: string): Promise<ArchivedBook[]> {
  const db = await openDB();
  const books = await getAllBooks();
  const lowerQuery = query.toLowerCase();

  return books.filter(
    (book) =>
      book.title.toLowerCase().includes(lowerQuery) ||
      book.topic.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Gets the total count of archived books
 */
export async function getBookCount(): Promise<number> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.count();

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * Clears all books from the archive (use with caution!)
 */
export async function clearAllBooks(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.clear();

    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);

    tx.oncomplete = () => db.close();
    tx.onerror = () => reject(tx.error);
  });
}
