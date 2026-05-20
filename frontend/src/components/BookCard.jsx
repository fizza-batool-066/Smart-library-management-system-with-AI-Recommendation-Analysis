import { motion } from 'framer-motion';
import { Star, BookOpen, Trash } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { getCoverFallback } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

export default function BookCard({ book, onClick, onBorrow, onDelete, showBorrow = false, loading = false }) {
  const available = book.availableCopies > 0;
  const { isAdmin } = useAuth();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="group cursor-pointer"
      onClick={() => onClick?.(book)}
    >
      <div className="relative overflow-hidden rounded-xl glass aspect-[2/3] mb-3 isolate">
        <img
          src={book.coverImage || getCoverFallback(book.title)}
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => { e.target.src = getCoverFallback(book.title); }}
        />
        {book.description && (
          <div className="absolute inset-x-0 bottom-0 max-h-[45%] bg-gradient-to-t from-black/95 via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-3 pointer-events-none">
            <p className="text-xs text-zinc-300 line-clamp-4 leading-relaxed">{book.description}</p>
          </div>
        )}
        <div className="absolute top-2 right-2 z-10">
          <Badge variant={available ? 'success' : 'destructive'}>
            {available ? 'Available' : 'Out'}
          </Badge>
        </div>
        {isAdmin && (
          <div className="absolute top-2 left-2 z-10">
            <Button
              size="sm"
              variant="destructive"
              onClick={(e) => { e.stopPropagation(); onDelete?.(book); }}
              className="h-8 w-8 p-1"
              title="Delete book"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-violet-400 transition-colors">{book.title}</h3>
      <p className="text-xs text-muted-foreground line-clamp-1">{book.author}</p>
      <div className="flex items-center justify-between mt-2">
        <span className="text-xs text-violet-400">{book.genre}</span>
        <div className="flex items-center gap-1 text-amber-400">
          <Star className="h-3 w-3 fill-current" />
          <span className="text-xs">{book.rating?.toFixed(1) || '4.0'}</span>
        </div>
      </div>
      {showBorrow && (
        <Button
          size="sm"
          className="w-full mt-3"
          disabled={!available || loading}
          onClick={(e) => { e.stopPropagation(); onBorrow?.(book); }}
        >
          <BookOpen className="h-3 w-3" />
          {loading ? 'Borrowing...' : available ? 'Borrow' : 'Unavailable'}
        </Button>
      )}
    </motion.div>
  );
}
