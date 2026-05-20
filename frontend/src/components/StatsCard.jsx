import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export default function StatsCard({ title, value, icon: Icon, trend, color = 'violet', delay = 0 }) {
  const colors = {
    violet: 'from-violet-500/20 to-violet-600/5 border-violet-500/20',
    indigo: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20',
    pink: 'from-pink-500/20 to-pink-600/5 border-pink-500/20',
    emerald: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
    amber: 'from-amber-500/20 to-amber-600/5 border-amber-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={cn('rounded-xl border bg-gradient-to-br p-6 glass', colors[color])}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {trend && <p className="text-xs text-emerald-400 mt-1">{trend}</p>}
        </div>
        {Icon && (
          <div className="p-3 rounded-lg bg-white/5">
            <Icon className="h-5 w-5 text-violet-400" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
