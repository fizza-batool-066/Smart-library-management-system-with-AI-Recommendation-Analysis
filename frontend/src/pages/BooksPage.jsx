import { useEffect, useState, useCallback } from 'react';
import { useRealtime } from '@/hooks/useRealtime';
import LiveFeed from '@/components/LiveFeed';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { booksAPI, transactionsAPI } from '@/services/api';
import BookCard from '@/components/BookCard';
import { useAuth } from '@/context/AuthContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/useToast';
import { getCoverFallback } from '@/lib/utils';

export default function BooksPage() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ search: '', genre: 'all', sort: 'title', order: 'asc', page: 1 });
  const [pagination, setPagination] = useState({});

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await booksAPI.getAll(filters);
      setBooks(data.data);
      setGenres(data.genres || []);
      setPagination(data.pagination);
    } catch {
      toast({ title: 'Error', description: 'Failed to load books' });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useRealtime({ onLibraryUpdate: fetchBooks, onBookCreated: fetchBooks, onBookUpdated: fetchBooks, onBookDeleted: fetchBooks });

  useEffect(() => {
    const timer = setTimeout(fetchBooks, 300);
    const h = () => fetchBooks();
    window.addEventListener('library:update', h);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('library:update', h);
    };
  }, [fetchBooks]);

  const { isAdmin } = useAuth();

  const handleDelete = async (book) => {
    if (!confirm(`Delete "${book.title}"? This will remove it from the library.`)) return;
    try {
      await booksAPI.delete(book._id);
      toast({ title: 'Deleted', description: `Removed "${book.title}"` });
      fetchBooks();
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Could not delete book' });
    }
  };

  const handleBorrow = async (book) => {
    setBorrowing(book._id);
    try {
      await transactionsAPI.borrow(book._id);
      toast({ title: 'Success', description: `Borrowed "${book.title}"` });
      setSelected(null);
      fetchBooks();
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Could not borrow' });
    } finally {
      setBorrowing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Library</h1>
        <p className="text-muted-foreground">Browse and borrow — availability updates in real time</p>
      </div>

      <LiveFeed />

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search books or authors..."
            className="pl-10"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
        </div>
        <Select value={filters.genre} onValueChange={(v) => setFilters({ ...filters, genre: v, page: 1 })}>
          <SelectTrigger className="w-full sm:w-40">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Genre" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Genres</SelectItem>
            {genres.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filters.sort} onValueChange={(v) => setFilters({ ...filters, sort: v })}>
          <SelectTrigger className="w-full sm:w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="title">Title</SelectItem>
            <SelectItem value="rating">Rating</SelectItem>
            <SelectItem value="borrowCount">Popular</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {Array(10).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[2/3]" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {books.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                showBorrow={!isAdmin}
                loading={borrowing === book._id}
                onClick={setSelected}
                onBorrow={handleBorrow}
                onDelete={handleDelete}
              />
            ))}
          </div>
          {pagination.pages > 1 && (
            <motion.div className="flex justify-center gap-2 mt-8">
              <Button variant="outline" disabled={filters.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>Previous</Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">Page {filters.page} of {pagination.pages}</span>
              <Button variant="outline" disabled={filters.page >= pagination.pages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>Next</Button>
            </motion.div>
          )}
        </>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>by {selected.author}</DialogDescription>
              </DialogHeader>
              <img
                src={selected.coverImage || getCoverFallback(selected.title)}
                alt={selected.title}
                className="w-full h-48 object-cover rounded-lg"
              />
              <div className="flex gap-2">
                <Badge>{selected.genre}</Badge>
                <Badge variant="secondary">{selected.publishedYear}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{selected.description}</p>
              <div className="flex justify-between text-sm">
                <span>Available: {selected.availableCopies}/{selected.totalCopies}</span>
                <span className="text-amber-400">★ {selected.rating}</span>
              </div>
              <Button
                className="w-full"
                disabled={selected.availableCopies < 1 || borrowing === selected._id}
                onClick={() => handleBorrow(selected)}
              >
                {borrowing === selected._id ? 'Borrowing...' : 'Borrow This Book'}
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
