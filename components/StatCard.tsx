"use client";

import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  gradient: string;
  delay?: number;
}

export function StatCard({ title, value, subtitle, icon: Icon, gradient, delay = 0 }: StatCardProps) {
  return (
    <div
      className="relative overflow-hidden rounded-2xl p-5 hover-lift animate-slide-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Gradient Background */}
      <div className={cn("absolute inset-0", gradient)} />
      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-white/80">{title}</p>
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm">
            <Icon className="w-5 h-5 text-white" />
          </div>
        </div>
        <p className="text-2xl md:text-3xl font-bold text-white tracking-tight">{value}</p>
        {subtitle && (
          <p className="text-xs text-white/60 mt-1.5">{subtitle}</p>
        )}
      </div>

      {/* Decorative circles */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-white/5" />
      <div className="absolute -right-2 -bottom-2 w-16 h-16 rounded-full bg-white/5" />
    </div>
  );
}
