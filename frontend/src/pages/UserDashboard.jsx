import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Sparkles, TrendingUp, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { transactionsAPI, recommendationsAPI, analyticsAPI } from '@/services/api';
import StatsCard from '@/components/StatsCard';
import BookCard from '@/components/BookCard';
import LiveFeed from '@/components/LiveFeed';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { formatDate, getDaysLeft, getCoverFallback } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useRealtime } from '@/hooks/useRealtime';

export default function UserDashboard() {
  const { user } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [borrowsRes, recsRes, analyticsRes] = await Promise.all([
        transactionsAPI.getActive(),
        recommendationsAPI.getMine(),
        analyticsAPI.getMine(),
      ]);
      setBorrows(borrowsRes.data.data);
      setRecommendations(recsRes.data.data.slice(0, 4));
      setAnalytics(analyticsRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useRealtime({
    onDashboardUpdate: fetchData,
    onLibraryUpdate: fetchData,
    onUserUpdate: fetchData,
  });

  useEffect(() => {
    fetchData();
    const handler = () => fetchData();
    window.addEventListener('dashboard:update', handler);
    window.addEventListener('library:update', handler);
    return () => {
      window.removeEventListener('dashboard:update', handler);
      window.removeEventListener('library:update', handler);
    };
  }, [fetchData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-bold">Welcome back, {user?.name?.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-1">Your library updates in real time</p>
      </motion.div>

      <LiveFeed />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Active Borrows" value={borrows.length} icon={BookOpen} color="violet" delay={0} />
        <StatsCard title="Books Read" value={analytics?.stats?.totalBorrows || 0} icon={TrendingUp} color="indigo" delay={0.1} />
        <StatsCard title="Recommendations" value={recommendations.length} icon={Sparkles} color="pink" delay={0.2} />
        <StatsCard title="Overdue" value={analytics?.stats?.overdueCount || 0} icon={Clock} color="amber" delay={0.3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Currently Borrowed</h2>
            <Link to="/books"><Button variant="ghost" size="sm">Browse <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          {borrows.length === 0 ? (
            <div className="glass rounded-xl p-8 text-center text-muted-foreground">
              <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
              <p>No active borrows. Browse the library to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {borrows.map((tx) => (
                <motion.div
                  key={tx._id}
                  layout
                  className="flex items-center gap-4 p-4 rounded-xl glass border border-border"
                >
                  <img
                    src={tx.book?.coverImage || getCoverFallback(tx.book?.title)}
                    alt={tx.book?.title}
                    className="w-12 h-16 object-cover rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{tx.book?.title}</p>
                    <p className="text-sm text-muted-foreground">Due {formatDate(tx.dueDate)}</p>
                  </div>
                  <Badge variant={tx.status === 'overdue' ? 'destructive' : getDaysLeft(tx.dueDate) <= 3 ? 'warning' : 'success'}>
                    {tx.status === 'overdue' ? 'Overdue' : `${getDaysLeft(tx.dueDate)}d left`}
                  </Badge>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">AI Recommendations</h2>
            <Link to="/recommendations"><Button variant="ghost" size="sm">View all <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          {recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">Borrow a book to get personalized recommendations.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {recommendations.map((rec) => (
                <BookCard key={rec._id} book={rec.book} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
