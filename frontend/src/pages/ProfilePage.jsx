import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, History, Save } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { authAPI, transactionsAPI, analyticsAPI } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import ImageUpload from '@/components/ImageUpload';
import { toast } from '@/hooks/useToast';
import { formatDate, getCoverFallback } from '@/lib/utils';
import { validateName, hasErrors } from '@/lib/validation';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useRealtime } from '@/hooks/useRealtime';

const GENRES = ['Fiction', 'Science Fiction', 'Fantasy', 'Self-Help', 'Biography', 'Technology', 'History', 'Thriller'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', favoriteGenres: [], avatar: '' });
  const [errors, setErrors] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, favoriteGenres: user.favoriteGenres || [], avatar: user.avatar || '' });
    }
  }, [user]);

  const loadHistory = useCallback(async () => {
    const [txRes, analyticsRes] = await Promise.all([transactionsAPI.getMy(), analyticsAPI.getMine()]);
    setTransactions(txRes.data.data);
    setAnalytics(analyticsRes.data.data);
  }, []);

  useRealtime({ onUserUpdate: loadHistory, onDashboardUpdate: loadHistory });

  useEffect(() => {
    loadHistory().finally(() => setLoading(false));
    const h = () => loadHistory();
    window.addEventListener('dashboard:update', h);
    return () => window.removeEventListener('dashboard:update', h);
  }, [loadHistory]);

  const handleSave = async () => {
    const fieldErrors = {};
    const nameErr = validateName(form.name);
    if (nameErr) fieldErrors.name = nameErr;
    if (hasErrors(fieldErrors)) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data.data);
      toast({ title: 'Saved', description: 'Profile updated successfully' });
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (txId) => {
    try {
      await transactionsAPI.return(txId);
      toast({ title: 'Returned', description: 'Book returned successfully' });
      loadHistory();
    } catch (err) {
      toast({ title: 'Error', description: err.response?.data?.message });
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="text-3xl font-bold">Profile</h1>

      <motion.div className="glass rounded-2xl p-6 border border-border">
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-6">
          <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-violet-500/30 shrink-0">
            {form.avatar ? (
              <img src={form.avatar} alt={user?.name} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full gradient-bg flex items-center justify-center text-3xl font-bold">
                {user?.name?.[0]}
              </div>
            )}
          </div>
          <div>
            <p className="font-semibold text-lg">{user?.name}</p>
            <p className="text-muted-foreground">{user?.email}</p>
            <Badge className="mt-1">{user?.role}</Badge>
          </div>
        </div>

        <div className="space-y-4">
          <ImageUpload
            label="Profile photo"
            value={form.avatar}
            onChange={(avatar) => setForm({ ...form, avatar })}
            round
            error={errors.avatar}
          />
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            {errors.name && <p className="text-xs text-red-400">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label>Favorite Genres</Label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      favoriteGenres: form.favoriteGenres.includes(g)
                        ? form.favoriteGenres.filter((x) => x !== g)
                        : [...form.favoriteGenres, g],
                    })
                  }
                  className={`text-xs px-3 py-1 rounded-full border ${
                    form.favoriteGenres.includes(g) ? 'bg-violet-500/20 border-violet-500/50 text-violet-300' : 'border-border'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </motion.div>

      {analytics?.monthlyActivity?.length > 0 && (
        <div className="glass rounded-2xl p-6 border border-border">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><BookOpen className="h-5 w-5" /> Reading Activity</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={analytics.monthlyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
              <XAxis dataKey="month" stroke="#71717a" fontSize={12} />
              <YAxis stroke="#71717a" fontSize={12} />
              <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #27272a', borderRadius: '8px' }} />
              <Bar dataKey="borrows" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="glass rounded-2xl p-6 border border-border">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><History className="h-5 w-5" /> Borrow History</h2>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No borrow history yet.</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx._id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <img
                  src={tx.book?.coverImage || getCoverFallback(tx.book?.title)}
                  alt=""
                  className="w-10 h-14 object-cover rounded shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{tx.book?.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(tx.createdAt)} · {tx.status}</p>
                </div>
                {tx.status === 'active' || tx.status === 'overdue' ? (
                  <Button size="sm" variant="outline" onClick={() => handleReturn(tx._id)}>Return</Button>
                ) : (
                  <Badge variant="secondary">Returned</Badge>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
