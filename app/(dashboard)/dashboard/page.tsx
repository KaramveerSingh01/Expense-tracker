"use client";

import { useEffect, useState } from "react";
import { StatCard } from "@/components/StatCard";
import { TransactionCard } from "@/components/TransactionCard";
import { AddTransactionDialog } from "@/components/AddTransactionDialog";
import { SpendingPieChart } from "@/components/charts/SpendingPieChart";
import { MonthlyBarChart } from "@/components/charts/MonthlyBarChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTransactionStore } from "@/stores/useTransactionStore";
import api from "@/lib/axios";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowLeftRight,
  Plus,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { transactions, loading, fetchTransactions } = useTransactionStore();
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0, transaction_count: 0 });
  const [categoryStats, setCategoryStats] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    fetchTransactions({ limit: "5" });
    loadStats();
  }, []);

  const loadStats = async () => {
    setStatsLoading(true);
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
      console.error("Failed to load stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Your financial overview at a glance
          </p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="gradient-primary text-white hover:opacity-90 gap-2"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Transaction</span>
        </Button>
      </div>

      {/* Stat Cards */}
      {statsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Income"
            value={formatCurrency(summary.income)}
            subtitle="All time earnings"
            icon={TrendingUp}
            gradient="gradient-income"
            delay={0}
          />
          <StatCard
            title="Total Expense"
            value={formatCurrency(summary.expense)}
            subtitle="All time spending"
            icon={TrendingDown}
            gradient="gradient-expense"
            delay={100}
          />
          <StatCard
            title="Balance"
            value={formatCurrency(summary.balance)}
            subtitle={summary.balance >= 0 ? "You're in profit!" : "Spending more than earning"}
            icon={Wallet}
            gradient="gradient-balance"
            delay={200}
          />
          <StatCard
            title="Transactions"
            value={summary.transaction_count.toString()}
            subtitle="Total records"
            icon={ArrowLeftRight}
            gradient="gradient-primary"
            delay={300}
          />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Spending by Category */}
        <Card className="glass-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-72 rounded-xl" />
            ) : (
              <SpendingPieChart data={categoryStats} />
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card className="glass-card border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold">Monthly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-72 rounded-xl" />
            ) : (
              <MonthlyBarChart data={monthlyStats} />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="glass-card border-border/50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-semibold">Recent Transactions</CardTitle>
          <Link href="/transactions">
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="p-2">
          {loading ? (
            <div className="space-y-3 p-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-xl" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Wallet className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No transactions yet</p>
              <p className="text-xs mt-1">Click &quot;Add Transaction&quot; to get started!</p>
            </div>
          ) : (
            <div className="divide-y divide-border/30">
              {transactions.slice(0, 5).map((t) => (
                <TransactionCard key={t._id} transaction={t} compact />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AddTransactionDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) {
            fetchTransactions({ limit: "5" });
            loadStats();
          }
        }}
      />
    </div>
  );
}
