import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Library, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/useToast';

const GENRES = ['Fiction', 'Science Fiction', 'Fantasy', 'Self-Help', 'Biography', 'Technology', 'History', 'Thriller'];

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', favoriteGenres: [] });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const toggleGenre = (genre) => {
    setForm((prev) => ({
      ...prev,
      favoriteGenres: prev.favoriteGenres.includes(genre)
        ? prev.favoriteGenres.filter((g) => g !== genre)
        : [...prev.favoriteGenres, genre],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast({ title: 'Error', description: 'Password must be at least 6 characters' });
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast({ title: 'Account created!', description: 'Welcome to SmartLibrary' });
      navigate('/dashboard');
    } catch (err) {
      toast({
        title: 'Registration failed',
        description: err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Try again',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <motion.div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <Library className="h-8 w-8 text-violet-400" />
            <span className="font-bold text-2xl gradient-text">SmartLibrary</span>
          </Link>
          <h1 className="text-2xl font-bold">Create account</h1>
          <p className="text-muted-foreground mt-1">Join the smart reading revolution</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 border border-border space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-10" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="email" className="pl-10" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input type="password" className="pl-10" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Favorite Genres</Label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGenre(g)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    form.favoriteGenres.includes(g)
                      ? 'bg-violet-500/20 border-violet-500/50 text-violet-300'
                      : 'border-border text-muted-foreground hover:border-violet-500/30'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating...' : <>Create Account <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </form>

        <p className="text-center mt-6 text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="text-violet-400 hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
