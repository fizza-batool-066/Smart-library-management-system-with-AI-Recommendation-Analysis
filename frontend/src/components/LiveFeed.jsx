import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio } from 'lucide-react';
import { useRealtime } from '@/hooks/useRealtime';

const labels = {
  borrow: 'borrowed a book',
  return: 'returned a book',
  book_created: 'added a new book',
  book_updated: 'updated a book',
};

export default function LiveFeed() {
  const [items, setItems] = useState([]);

  useRealtime({
    onActivity: (data) => {
      setItems((prev) => [{ id: Date.now(), ...data }, ...prev].slice(0, 5));
    },
    onLibraryUpdate: (data) => {
      if (data.type === 'borrow' || data.type === 'return') {
        setItems((prev) => [{ id: Date.now(), type: data.type, message: data.message || `Someone ${labels[data.type]}` }, ...prev].slice(0, 5));
      }
    },
  });

  useEffect(() => {
    const t = setInterval(() => setItems((prev) => prev.slice(0, 5)), 60000);
    return () => clearInterval(t);
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="glass rounded-xl border border-violet-500/20 p-4 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <Radio className="h-4 w-4 text-violet-400" />
        <span className="text-sm font-medium">Live activity</span>
      </div>
      <AnimatePresence mode="popLayout">
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-muted-foreground py-1 border-b border-border/50 last:border-0"
          >
            {item.message || `${item.userName || 'A user'} ${labels[item.type] || item.type}`}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
