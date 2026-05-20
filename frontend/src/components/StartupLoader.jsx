import React from 'react';
import { useAuth } from '@/context/AuthContext';

export default function StartupLoader({ children }) {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="startup-overlay">
        <div className="startup-inner">
          <div className="startup-spinner" aria-hidden />
          <div className="startup-title">Smart Library</div>
          <div className="startup-sub">Loading your library…</div>
        </div>
      </div>
    );
  }

  return children;
}
