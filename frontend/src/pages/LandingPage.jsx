import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Library, Sparkles, BarChart3, Zap, Shield, BookOpen,
  ArrowRight, Star, Users, TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Sparkles, title: 'AI Recommendations', desc: 'Personalized book suggestions based on your reading history and preferences.' },
  { icon: BarChart3, title: 'Smart Analytics', desc: 'Track reading patterns, borrow trends, and library insights in real-time.' },
  { icon: Zap, title: 'Real-Time Updates', desc: 'Live notifications for borrows, returns, and dashboard updates via WebSocket.' },
  { icon: Shield, title: 'Secure Access', desc: 'JWT authentication with role-based admin and user permissions.' },
  { icon: BookOpen, title: 'Digital Library', desc: 'Browse, search, filter, and borrow from a vast collection of books.' },
  { icon: TrendingUp, title: 'Trending Insights', desc: 'Discover trending books, popular genres, and community favorites.' },
];

export default function LandingPage() {
  return (
    <motion.div className="min-h-screen bg-background overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl" />
        <motion.div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl" />
      </div>

      <nav className="fixed top-0 w-full z-50 glass border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Library className="h-7 w-7 text-violet-400" />
            <span className="font-bold text-xl gradient-text">SmartLibrary</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login"><Button variant="ghost">Login</Button></Link>
            <Link to="/signup"><Button>Get Started <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-violet-300 mb-6">
              <Sparkles className="h-4 w-4" /> AI-Powered Library Management
            </span>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              The Future of<br />
              <span className="gradient-text">Smart Libraries</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Manage books, track reading habits, get AI recommendations, and unlock powerful analytics — all in one stunning platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup"><Button size="lg">Start Free <ArrowRight className="h-5 w-5" /></Button></Link>
              <Link to="/login"><Button size="lg" variant="outline">Sign In</Button></Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-20 grid grid-cols-3 gap-8 max-w-lg mx-auto"
          >
            {[
              { icon: BookOpen, val: '10K+', label: 'Books' },
              { icon: Users, val: '5K+', label: 'Readers' },
              { icon: Star, val: '4.9', label: 'Rating' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <s.icon className="h-6 w-6 text-violet-400 mx-auto mb-2" />
                <p className="text-2xl font-bold">{s.val}</p>
                <p className="text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-4">
        <motion.div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Everything you need</h2>
          <p className="text-muted-foreground text-center mb-12 max-w-xl mx-auto">
            A complete library management solution with cutting-edge AI and analytics.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="p-6 rounded-2xl glass border border-border hover:border-violet-500/30 transition-colors"
              >
                <div className="p-3 rounded-xl bg-violet-500/10 w-fit mb-4">
                  <f.icon className="h-6 w-6 text-violet-400" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="py-20 px-4">
        <motion.div className="max-w-4xl mx-auto text-center glass rounded-3xl p-12 border border-violet-500/20">
          <h2 className="text-3xl font-bold mb-4">Ready to transform your library?</h2>
          <p className="text-muted-foreground mb-8">Join thousands of readers using SmartLibrary today.</p>
          <Link to="/signup"><Button size="lg">Create Free Account</Button></Link>
        </motion.div>
      </section>

      <footer className="border-t border-border py-8 px-4 text-center text-sm text-muted-foreground">
        <p>&copy; 2026 SmartLibrary. All rights reserved.</p>
      </footer>
    </motion.div>
  );
}
