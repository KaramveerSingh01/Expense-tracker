"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SpendingPieChart } from "@/components/charts/SpendingPieChart";
import { MonthlyBarChart } from "@/components/charts/MonthlyBarChart";
import api from "@/lib/axios";
import { BarChart3, Trophy, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryStat {
  _id: string;
  total: number;
  count: number;
  category: {
    name: string;
    icon: string;
    color: string;
  };
}

interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}

interface Summary {
  income: number;
  expense: number;
  balance: number;
  transaction_count: number;
}

export default function AnalyticsPage() {
  const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
  const [monthlyStats, setMonthlyStats] = useState<MonthlyData[]>([]);
  const [summary, setSummary] = useState<Summary>({ income: 0, expense: 0, balance: 0, transaction_count: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const [summaryRes, categoryRes, monthlyRes] = await Promise.all([
        api.get("/stats/summary"),
        api.get("/stats/by-category"),
        api.get("/stats/monthly"),
      ]);
      setSummary(summaryRes.data);
      setCategoryStats(categoryRes.data);
      setMonthlyStats(monthlyRes.data);
    } catch (error) {
      console.error("Failed to load analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  const totalExpense = categoryStats.reduce((sum, s) => sum + s.total, 0);

  // Current month stats
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentMonthData = monthlyStats.find((m) => m.month === currentMonth);
  const prevMonth = monthlyStats.length >= 2 ? monthlyStats[monthlyStats.length - 2] : null;
  const currentExpense = currentMonthData?.expense || 0;
  const prevExpense = prevMonth?.expense || 0;
  const expenseChange = prevExpense > 0 ? ((currentExpense - prevExpense) / prevExpense) * 100 : 0;

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Deep dive into your spending patterns
        </p>
      </div>

      {/* Quick Insights */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="glass-card border-border/50 animate-slide-up" style={{ animationDelay: "0ms" }}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/15">
                  <TrendingUp className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Savings Rate</p>
                  <p className="text-xl font-bold">
                    {summary.income > 0
                      ? `${((summary.balance / summary.income) * 100).toFixed(1)}%`
                      : "N/A"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50 animate-slide-up" style={{ animationDelay: "100ms" }}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-500/15">
                  <TrendingDown className="w-6 h-6 text-red-400" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Monthly Change</p>
                  <p className={cn("text-xl font-bold", expenseChange > 0 ? "text-red-400" : "text-emerald-400")}>
                    {expenseChange > 0 ? "+" : ""}
                    {expenseChange.toFixed(1)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-border/50 animate-slide-up" style={{ animationDelay: "200ms" }}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary/15">
                  <BarChart3 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Avg. Daily Spend</p>
                  <p className="text-xl font-bold">
                    {formatCurrency(
                      summary.transaction_count > 0
                        ? summary.expense / Math.max(summary.transaction_count, 1)
                        : 0
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Income vs Expense */}
        <Card className="glass-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Income vs Expense</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-72 rounded-xl" />
            ) : (
              <MonthlyBarChart data={monthlyStats} />
            )}
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="glass-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Expense Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-72 rounded-xl" />
            ) : (
              <SpendingPieChart data={categoryStats} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Spending Categories */}
      <Card className="glass-card border-border/50">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <CardTitle className="text-lg font-semibold">Top Spending Categories</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : categoryStats.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No expense data available yet
            </div>
          ) : (
            <div className="space-y-3">
              {categoryStats.slice(0, 8).map((stat, index) => {
                const percentage = totalExpense > 0 ? (stat.total / totalExpense) * 100 : 0;
                return (
                  <div
                    key={stat._id}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-accent/30 transition-colors animate-slide-up"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    {/* Rank */}
                    <span className="text-lg font-bold text-muted-foreground w-6 text-center">
                      {index + 1}
                    </span>

                    {/* Icon */}
                    <div
                      className="flex items-center justify-center w-10 h-10 rounded-xl text-lg shrink-0"
                      style={{ backgroundColor: `${stat.category.color}20` }}
                    >
                      {stat.category.icon}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-medium truncate">{stat.category.name}</p>
                        <p className="text-sm font-semibold text-red-400 shrink-0 ml-2">
                          {formatCurrency(stat.total)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-1000"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: stat.category.color,
                            }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0 w-12 text-right">
                          {percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
