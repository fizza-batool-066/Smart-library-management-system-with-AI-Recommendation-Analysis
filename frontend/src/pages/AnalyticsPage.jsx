import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { analyticsAPI } from '@/services/api';
import StatsCard from '@/components/StatsCard';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';

const COLORS = ['#8b5cf6', '#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#3b82f6', '#a855f7'];

export default function AnalyticsPage() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const api = isAdmin ? analyticsAPI.getDashboard : analyticsAPI.getMine;
        const { data: res } = await api();
        setData(isAdmin ? res.data : { user: res.data });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
    const handler = () => fetch();
    window.addEventListener('dashboard:update', handler);
    return () => window.removeEventListener('dashboard:update', handler);
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-4 gap-4">{Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-28" />)}</div>
      </div>
    );
  }

  if (!isAdmin) {
    const userData = data?.user;
    return (
      <div className="space-y-8">
        <h1 className="text-3xl font-bold">My Analytics</h1>
        <div className="grid grid-cols-2 gap-4">
          <StatsCard title="Total Borrows" value={userData?.stats?.totalBorrows || 0} icon={BarChart3} />
          <StatsCard title="Overdue" value={userData?.stats?.overdueCount || 0} icon={AlertTriangle} color="amber" />
        </div>
        {userData?.genreBreakdown?.length > 0 && (
          <div className="glass rounded-2xl p-6 border border-border">
            <h2 className="text-lg font-semibold mb-4">Genre Breakdown</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={userData.genreBreakdown} dataKey="count" nameKey="genre" cx="50%" cy="50%" outerRadius={100} label>
                  {userData.genreBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #27272a' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    );
  }

  const { overview, borrowTrend, popularGenres, mostBorrowed, lateStats } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <p className="text-muted-foreground">Library-wide insights and trends</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard title="Total Books" value={overview?.totalBooks} icon={BarChart3} color="violet" />
        <StatsCard title="Total Users" value={overview?.totalUsers} icon={Users} color="indigo" />
        <StatsCard title="Active Borrows" value={overview?.activeBorrows} icon={TrendingUp} color="pink" />
        <StatsCard title="Active Users" value={overview?.activeUsers} icon={Users} color="emerald" />
        <StatsCard title="Overdue" value={overview?.overdueCount} icon={AlertTriangle} color="amber" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 border border-border">
          <h2 className="text-lg font-semibold mb-4">Borrow Trends (30 days)</h2>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={borrowTrend}>
              <defs>
                <linearGradient id="colorBorrows" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #27272a', borderRadius: '8px' }} />
              <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="url(#colorBorrows)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="glass rounded-2xl p-6 border border-border">
          <h2 className="text-lg font-semibold mb-4">Popular Genres</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={popularGenres} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis type="number" stroke="#71717a" fontSize={11} />
              <YAxis dataKey="genre" type="category" stroke="#71717a" fontSize={11} width={100} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #27272a' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 border border-border">
        <h2 className="text-lg font-semibold mb-4">Most Borrowed Books</h2>
        <div className="space-y-3">
          {mostBorrowed?.map((book, i) => (
            <motion.div
              key={book._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-4"
            >
              <span className="text-violet-400 font-bold w-6">#{i + 1}</span>
              <div className="flex-1">
                <p className="font-medium">{book.title}</p>
                <p className="text-sm text-muted-foreground">{book.author} · {book.genre}</p>
              </div>
              <span className="text-sm text-violet-300">{book.borrowCount} borrows</span>
            </motion.div>
          ))}
        </div>
      </div>

      {lateStats?.length > 0 && (
        <div className="glass rounded-2xl p-6 border border-border">
          <h2 className="text-lg font-semibold mb-4">Late Return Statistics</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={lateStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #27272a' }} />
              <Bar dataKey="totalLate" fill="#ef4444" radius={[4, 4, 0, 0]} name="Late Returns" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
