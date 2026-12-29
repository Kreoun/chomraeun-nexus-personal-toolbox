import React, { useState, useRef } from 'react';
import {
  Library,
  Plus,
  BookOpen,
  Star,
  Quote,
  CheckCircle,
  Download,
  Upload,
  Trash2,
  Bookmark,
  Edit2,
} from 'lucide-react';
import { Book } from '../../../types';
import { storageService } from '../../../services/storage';

interface BooksModuleProps {
  books: Book[];
  onAddBook: (book: Omit<Book, 'id'>) => void;
  onUpdateBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
  onImportBooks: (books: Book[]) => void;
}

export const BooksModule: React.FC<BooksModuleProps> = ({
  books,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onImportBooks,
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [activeBook, setActiveBook] = useState<Book | null>(books[0] || null);
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Takeaway & Quote Inputs
  const [newTakeaway, setNewTakeaway] = useState('');
  const [newQuote, setNewQuote] = useState('');

  // Add Book Form State
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState(350);
  const [genre, setGenre] = useState('Computer Science');
  const [status, setStatus] = useState<Book['status']>('want-to-read');
  const [rating, setRating] = useState(5);

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddBook({
      title: title.trim(),
      author: author.trim() || 'Unknown',
      status,
      rating,
      currentPage: status === 'completed' ? totalPages : 0,
      totalPages: Number(totalPages) || 1,
      genre,
      coverColor: '#0ea5e9',
      keyTakeaways: [],
      quotes: [],
    });

    setTitle('');
    setAuthor('');
    setShowAddModal(false);
  };

  // Add takeaway to active book
  const handleAddTakeaway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook || !newTakeaway.trim()) return;

    const updated = {
      ...activeBook,
      keyTakeaways: [...activeBook.keyTakeaways, newTakeaway.trim()],
    };
    setActiveBook(updated);
    onUpdateBook(updated);
    setNewTakeaway('');
  };

  // Add quote to active book
  const handleAddQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook || !newQuote.trim()) return;

    const updated = {
      ...activeBook,
      quotes: [...activeBook.quotes, `"${newQuote.trim()}"`],
    };
    setActiveBook(updated);
    onUpdateBook(updated);
    setNewQuote('');
  };

  // Update Page Progress
  const handleUpdatePage = (newPage: number) => {
    if (!activeBook) return;
    const clamped = Math.min(activeBook.totalPages, Math.max(0, newPage));
    const isNowFinished = clamped >= activeBook.totalPages;
    const updated: Book = {
      ...activeBook,
      currentPage: clamped,
      status: isNowFinished ? 'completed' : activeBook.status === 'want-to-read' ? 'reading' : activeBook.status,
      finishedDate: isNowFinished ? new Date().toISOString().split('T')[0] : activeBook.finishedDate,
    };
    setActiveBook(updated);
    onUpdateBook(updated);
  };

  // Export functions
  const handleExportJSON = () => {
    storageService.downloadJSON(
      books,
      `nexus_books_library_${new Date().toISOString().split('T')[0]}.json`
    );
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Author', 'Status', 'Rating', 'CurrentPage', 'TotalPages', 'Genre'];
    const rows = books.map((b) => [
      b.id,
      b.title,
      b.author,
      b.status,
      b.rating,
      b.currentPage,
      b.totalPages,
      b.genre,
    ]);
    storageService.downloadCSV(
      headers,
      rows,
      `nexus_books_${new Date().toISOString().split('T')[0]}.csv`
    );
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) onImportBooks(parsed);
      } catch (err: any) {
        alert('Could not parse books JSON: ' + err.message);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredBooks = books.filter(
    (b) => selectedStatus === 'all' || b.status === selectedStatus
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <Library className="w-5 h-5 text-purple-400" />
            Books Library & Reading Shelf
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Reading progress, high-yield takeaways, and memorable quote stash.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-zinc-950 bg-purple-400 hover:bg-purple-300 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Book
          </button>

          <button
            onClick={handleExportJSON}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download JSON"
          >
            <Download className="w-3.5 h-3.5 text-purple-400" />
            JSON
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            CSV
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
            title="Import Books"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-400" />
            Import
          </button>
        </div>
      </div>

      {/* Shelf Filter Tabs */}
      <div className="flex items-center gap-1 text-xs">
        {['all', 'reading', 'want-to-read', 'completed', 'on-hold'].map((st) => (
          <button
            key={st}
            onClick={() => setSelectedStatus(st)}
            className={`px-3 py-1 rounded-md capitalize font-medium transition-colors cursor-pointer ${
              selectedStatus === st
                ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
            }`}
          >
            {st.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Main Layout: Bookshelf Grid + Active Book Details Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bookshelf Cards (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredBooks.map((book) => {
            const isSelected = activeBook?.id === book.id;
            const progress = Math.round((book.currentPage / book.totalPages) * 100);
            return (
              <div
                key={book.id}
                onClick={() => setActiveBook(book)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-zinc-900 border-purple-500/80 shadow-md ring-1 ring-purple-500/30'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900/90'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-zinc-100 line-clamp-2 leading-snug">
                      {book.title}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBook(book.id);
                        if (activeBook?.id === book.id) setActiveBook(null);
                      }}
                      className="text-zinc-600 hover:text-rose-400 p-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-[11px] text-zinc-400">by {book.author}</div>
                  <div className="text-[10px] text-zinc-500 mt-1 capitalize">
                    {book.genre} · {book.status.replace('-', ' ')}
                  </div>

                  {/* Rating Stars */}
                  <div className="flex items-center gap-0.5 mt-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= book.rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 pt-3 border-t border-zinc-800/80 space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                    <span>
                      {book.currentPage} / {book.totalPages} p
                    </span>
                    <span className="text-purple-400">{progress}%</span>
                  </div>
                  <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-500 h-full rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Book Detail Drawer (5 cols) */}
        <div className="lg:col-span-5 bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 space-y-5">
          {activeBook ? (
            <>
              <div>
                <div className="flex items-center justify-between text-xs text-zinc-500 uppercase tracking-wider mb-1">
                  <span>Selected Book Inspector</span>
                  <span className="font-mono text-purple-400 capitalize">
                    {activeBook.status.replace('-', ' ')}
                  </span>
                </div>
                <h3 className="text-base font-bold text-zinc-100">
                  {activeBook.title}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">by {activeBook.author}</p>
              </div>

              {/* Page Progress Control */}
              <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">Log Current Page</span>
                  <span className="font-mono text-zinc-400">
                    Page {activeBook.currentPage} of {activeBook.totalPages}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={activeBook.totalPages}
                    value={activeBook.currentPage}
                    onChange={(e) => handleUpdatePage(Number(e.target.value))}
                    className="flex-1"
                  />
                  <input
                    type="number"
                    min={0}
                    max={activeBook.totalPages}
                    value={activeBook.currentPage}
                    onChange={(e) => handleUpdatePage(Number(e.target.value))}
                    className="w-16 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-zinc-100 font-mono text-center focus:outline-none"
                  />
                </div>
              </div>

              {/* High-Yield Key Takeaways */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Key Takeaways ({activeBook.keyTakeaways.length})
                  </span>
                </div>

                <form onSubmit={handleAddTakeaway} className="flex gap-2">
                  <input
                    type="text"
                    value={newTakeaway}
                    onChange={(e) => setNewTakeaway(e.target.value)}
                    placeholder="Log a key lesson or framework..."
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {activeBook.keyTakeaways.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-2 bg-zinc-950 border border-zinc-800/80 rounded-lg text-xs text-zinc-300"
                    >
                      • {t}
                    </div>
                  ))}
                </div>
              </div>

              {/* Memorable Quotes Stash */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Quote className="w-3.5 h-3.5 text-amber-400" />
                    Memorable Quotes ({activeBook.quotes.length})
                  </span>
                </div>

                <form onSubmit={handleAddQuote} className="flex gap-2">
                  <input
                    type="text"
                    value={newQuote}
                    onChange={(e) => setNewQuote(e.target.value)}
                    placeholder="Quote text..."
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg cursor-pointer"
                  >
                    Add
                  </button>
                </form>

                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {activeBook.quotes.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-2 bg-zinc-950 border border-zinc-800/80 rounded-lg text-xs text-zinc-300 italic"
                    >
                      {q}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-xs text-zinc-500">
              Select a book on the shelf to view details or add notes.
            </div>
          )}
        </div>
      </div>

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-xl shadow-2xl p-6">
            <h3 className="text-base font-semibold text-zinc-100 mb-4">
              Add Book to Library
            </h3>
            <form onSubmit={handleCreateBook} className="space-y-4 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Book Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clean Code"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Author</label>
                <input
                  type="text"
                  required
                  placeholder="Robert C. Martin"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Total Pages</label>
                  <input
                    type="number"
                    value={totalPages}
                    onChange={(e) => setTotalPages(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 font-mono text-zinc-100 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Genre</label>
                  <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e: any) => setStatus(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  >
                    <option value="want-to-read">Want to Read</option>
                    <option value="reading">Reading</option>
                    <option value="completed">Completed</option>
                    <option value="on-hold">On Hold</option>
                  </select>
                </div>
                <div>
                  <label className="block text-zinc-400 mb-1">Rating (1-5)</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-100 focus:outline-none"
                  >
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-400 hover:bg-purple-300 text-zinc-950 font-semibold rounded-lg cursor-pointer"
                >
                  Add to Shelf
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
