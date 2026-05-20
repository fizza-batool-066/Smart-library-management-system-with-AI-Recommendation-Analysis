import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Users, BookOpen, AlertTriangle } from 'lucide-react';
import { adminAPI, booksAPI } from '@/services/api';
import StatsCard from '@/components/StatsCard';
import ImageUpload from '@/components/ImageUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/useToast';
import { validateBookForm, hasErrors } from '@/lib/validation';
import { useRealtime } from '@/hooks/useRealtime';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';

const emptyBook = {
  title: '', author: '', genre: 'Fiction', description: '', isbn: '',
  coverImage: '', publishedYear: new Date().getFullYear(), totalCopies: 1, availableCopies: 1, rating: 4,
};

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(emptyBook);
  const [formErrors, setFormErrors] = useState({});
  const [tab, setTab] = useState('overview');

  const fetchAll = useCallback(async () => {
    try {
      const [dashRes, booksRes, usersRes] = await Promise.all([
        adminAPI.getDashboard(),
        booksAPI.getAll({ limit: 50 }),
        adminAPI.getUsers(),
      ]);
      setDashboard(dashRes.data.data);
      setBooks(booksRes.data.data);
      setUsers(usersRes.data.data);
    } catch {
      toast({ title: 'Error', description: 'Failed to load admin data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useRealtime({ onLibraryUpdate: fetchAll, onDashboardUpdate: fetchAll });

  useEffect(() => {
    fetchAll();
    const h = () => fetchAll();
    window.addEventListener('library:update', h);
    return () => window.removeEventListener('library:update', h);
  }, [fetchAll]);

  const openCreate = () => {
    setEditingBook(null);
    setForm(emptyBook);
    setFormErrors({});
    setDialogOpen(true);
  };

  const openEdit = (book) => {
    setEditingBook(book);
    setForm({ ...book });
    setFormErrors({});
    setDialogOpen(true);
  };

  const handleSaveBook = async () => {
    const errors = validateBookForm(form, { requireCover: !editingBook });
    if (hasErrors(errors)) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    try {
      if (editingBook) {
        await booksAPI.update(editingBook._id, form);
        toast({ title: 'Updated', description: 'Book updated successfully' });
      } else {
        await booksAPI.create(form);
        toast({ title: 'Created', description: 'Book added successfully' });
      }
      setDialogOpen(false);
      fetchAll();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to save';
      toast({ title: 'Error', description: msg });
    }
  };

  const handleDeleteBook = async (id) => {
    if (!confirm('Remove this book?')) return;
    try {
      await booksAPI.delete(id);
      toast({ title: 'Removed', description: 'Book removed' });
      fetchAll();
    } catch {
      toast({ title: 'Error', description: 'Failed to delete' });
    }
  };

  const toggleUser = async (user) => {
    try {
      await adminAPI.updateUser(user._id, { isActive: !user.isActive });
      fetchAll();
    } catch {
      toast({ title: 'Error', description: 'Failed to update user' });
    }
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  const overview = dashboard?.analytics?.overview;
  const borrowTrend = dashboard?.analytics?.borrowTrend || [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <motion.div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground">Manage books, users, and library operations</p>
        </motion.div>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Book</Button>
      </div>

      <motion.div className="flex gap-2 border-b border-border pb-2">
        {['overview', 'books', 'users', 'overdue'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
              tab === t ? 'bg-violet-500/20 text-violet-300' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t}
          </button>
        ))}
      </motion.div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Books" value={overview?.totalBooks} icon={BookOpen} />
            <StatsCard title="Users" value={overview?.totalUsers} icon={Users} color="indigo" />
            <StatsCard title="Active Borrows" value={overview?.activeBorrows} icon={BookOpen} color="pink" />
            <StatsCard title="Overdue" value={overview?.overdueCount} icon={AlertTriangle} color="amber" />
          </div>
          <div className="glass rounded-2xl p-6 border border-border">
            <h2 className="text-lg font-semibold mb-4">Borrow Trends</h2>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={borrowTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ background: '#12121a', border: '1px solid #27272a' }} />
                <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {tab === 'books' && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-3 px-2">Title</th>
                <th className="text-left py-3 px-2">Author</th>
                <th className="text-left py-3 px-2">Genre</th>
                <th className="text-left py-3 px-2">Available</th>
                <th className="text-right py-3 px-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="py-3 px-2 font-medium">{book.title}</td>
                  <td className="py-3 px-2">{book.author}</td>
                  <td className="py-3 px-2"><Badge>{book.genre}</Badge></td>
                  <td className="py-3 px-2">{book.availableCopies}/{book.totalCopies}</td>
                  <td className="py-3 px-2 text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(book)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDeleteBook(book._id)}><Trash2 className="h-4 w-4 text-red-400" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          {users.map((u) => (
            <div key={u._id} className="flex items-center justify-between p-4 rounded-xl glass border border-border">
              <div>
                <p className="font-medium">{u.name}</p>
                <p className="text-sm text-muted-foreground">{u.email}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge>{u.role}</Badge>
                <Badge variant={u.isActive ? 'success' : 'destructive'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                <Button size="sm" variant="outline" onClick={() => toggleUser(u)}>
                  {u.isActive ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'overdue' && (
        <div className="space-y-3">
          {dashboard?.overdue?.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No overdue books</p>
          ) : (
            dashboard?.overdue?.map((tx) => (
              <div key={tx._id} className="flex items-center justify-between p-4 rounded-xl glass border border-red-500/20">
                <div>
                  <p className="font-medium">{tx.book?.title}</p>
                  <p className="text-sm text-muted-foreground">{tx.user?.name} · {tx.user?.email}</p>
                </div>
                <Badge variant="destructive">Overdue</Badge>
              </div>
            ))
          )}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingBook ? 'Edit Book' : 'Add New Book'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <ImageUpload
              label="Book cover"
              value={form.coverImage}
              onChange={(coverImage) => setForm({ ...form, coverImage })}
              error={formErrors.coverImage}
              required={!editingBook}
            />
            {['title', 'author', 'genre', 'isbn'].map((field) => (
              <div key={field} className="space-y-1">
                <Label className="capitalize">{field}</Label>
                <Input
                  value={form[field] || ''}
                  onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                />
                {formErrors[field] && <p className="text-xs text-red-400">{formErrors[field]}</p>}
              </div>
            ))}
            <div className="space-y-1">
              <Label>Description</Label>
              <Input value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Total Copies</Label>
                <Input type="number" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: +e.target.value, availableCopies: editingBook ? form.availableCopies : +e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Rating</Label>
                <Input type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => setForm({ ...form, rating: +e.target.value })} />
              </div>
            </div>
            <Button className="w-full" onClick={handleSaveBook}>Save Book</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
