
import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = "" }) => {
  return (
    <div className={`bg-white/90 backdrop-blur-[10px] rounded-[20px] border border-white/30 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] ${className}`}>
      {children}
    </div>
  );
};
