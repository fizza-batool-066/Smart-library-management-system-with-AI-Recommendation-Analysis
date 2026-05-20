import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, RefreshCw, Heart } from 'lucide-react';
import { recommendationsAPI } from '@/services/api';
import BookCard from '@/components/BookCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/hooks/useToast';

function Section({ title, icon: Icon, books, reason }) {
  if (!books?.length) return null;
  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="h-5 w-5 text-violet-400" />
        <h2 className="text-xl font-semibold">{title}</h2>
      </div>
      <motion.div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {books.map((item, i) => {
          const book = item.book || item;
          return (
            <div key={book._id || i}>
              <BookCard book={book} />
              {item.reason && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.reason}</p>}
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}

export default function RecommendationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const { data: res } = await recommendationsAPI.getPage();
      setData(res.data);
    } catch {
      toast({ title: 'Error', description: 'Failed to load recommendations' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const { data: res } = await recommendationsAPI.refresh();
      setData((prev) => ({ ...prev, personalized: res.data }));
      toast({ title: 'Refreshed', description: 'AI recommendations updated' });
    } catch {
      toast({ title: 'Error', description: 'Could not refresh' });
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-4 gap-4">{Array(8).fill(0).map((_, i) => <Skeleton key={i} className="aspect-[2/3]" />)}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-violet-400" />
            AI Recommendations
          </h1>
          <p className="text-muted-foreground mt-1">Personalized picks powered by your reading patterns</p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing} variant="outline">
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh AI
        </Button>
      </div>

      <Section title="For You" icon={Heart} books={data?.personalized} />
      <Section title="Because You Read" icon={Sparkles} books={data?.becauseYouRead} />
      <Section title="Trending Now" icon={TrendingUp} books={data?.trending} />
      <Section title={`Popular in ${data?.genre || 'Your Genre'}`} icon={TrendingUp} books={data?.similarGenres} />
      <Section title="Most Popular" icon={TrendingUp} books={data?.popular} />
    </div>
  );
}
