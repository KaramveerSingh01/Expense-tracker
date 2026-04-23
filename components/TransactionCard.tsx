"use client";

import { Transaction } from "@/stores/useTransactionStore";
import { CategoryBadge } from "./CategoryBadge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface TransactionCardProps {
  transaction: Transaction;
  onEdit?: (transaction: Transaction) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}

export function TransactionCard({
  transaction,
  onEdit,
  onDelete,
  compact = false,
}: TransactionCardProps) {
  const isExpense = transaction.type === "expense";
  const formattedAmount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(transaction.amount);

  const formattedDate = new Date(transaction.date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: compact ? undefined : "numeric",
  });

  return (
    <div className="group flex items-center gap-3 md:gap-4 px-4 py-3 rounded-xl hover:bg-accent/30 transition-colors">
      {/* Category Icon */}
      <div
        className="flex items-center justify-center w-10 h-10 md:w-11 md:h-11 rounded-xl shrink-0 text-lg"
        style={{
          backgroundColor: `${transaction.category?.color || "#64748b"}15`,
        }}
      >
        {transaction.category?.icon || "📦"}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">
          {transaction.description || transaction.category?.name || "Transaction"}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {!compact && transaction.category && (
            <CategoryBadge
              icon={transaction.category.icon}
              name={transaction.category.name}
              color={transaction.category.color}
            />
          )}
          <span className="text-xs text-muted-foreground">{formattedDate}</span>
        </div>
      </div>

      {/* Amount */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="text-right">
          <p
            className={cn(
              "text-sm font-semibold",
              isExpense ? "text-red-400" : "text-emerald-400"
            )}
          >
            {isExpense ? "-" : "+"}
            {formattedAmount}
          </p>
        </div>

        {/* Actions */}
        {(onEdit || onDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent hover:text-accent-foreground cursor-pointer outline-none"
            >
                <MoreHorizontal className="w-4 h-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="glass-card">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(transaction)} className="cursor-pointer">
                  <Pencil className="mr-2 w-4 h-4" />
                  Edit
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(transaction._id)}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 w-4 h-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
