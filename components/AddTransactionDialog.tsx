"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTransactionStore, Category, Transaction } from "@/stores/useTransactionStore";
import { Loader2 } from "lucide-react";

const transactionSchema = z.object({
  description: z.string().optional(),
  amount: z.string().min(1, "Amount is required"),
  type: z.enum(["income", "expense"]),
  categoryId: z.string().min(1, "Category is required"),
  date: z.string().min(1, "Date is required"),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface AddTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editTransaction?: Transaction | null;
}

export function AddTransactionDialog({
  open,
  onOpenChange,
  editTransaction,
}: AddTransactionDialogProps) {
  const { categories, fetchCategories, addTransaction, updateTransaction } =
    useTransactionStore();
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<"income" | "expense">("expense");

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: "expense",
      date: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (open) {
      fetchCategories();
      if (editTransaction) {
        setValue("description", editTransaction.description || "");
        setValue("amount", editTransaction.amount.toString());
        setValue("type", editTransaction.type);
        setValue("categoryId", editTransaction.categoryId);
        setValue("date", editTransaction.date);
        setSelectedType(editTransaction.type);
      } else {
        reset({
          type: "expense",
          date: new Date().toISOString().slice(0, 10),
          description: "",
          amount: "",
          categoryId: "",
        });
        setSelectedType("expense");
      }
    }
  }, [open, editTransaction, fetchCategories, setValue, reset]);

  const filteredCategories = categories.filter((cat) => {
    if (selectedType === "income") {
      return ["Salary", "Freelance", "Investments", "Other"].includes(cat.name);
    }
    return !["Salary", "Freelance", "Investments"].includes(cat.name);
  });

  const onSubmit = async (data: TransactionFormData) => {
    setLoading(true);
    try {
      const payload = { ...data, amount: parseFloat(data.amount) };
      if (editTransaction) {
        await updateTransaction(editTransaction._id, payload);
        toast.success("Transaction updated!");
      } else {
        await addTransaction(payload);
        toast.success("Transaction added!");
      }
      onOpenChange(false);
      reset();
    } catch (err) {
      toast.error("Failed to save transaction");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card border-border/50 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl">
            {editTransaction ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {editTransaction
              ? "Update the transaction details below"
              : "Record a new income or expense"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          {/* Type Toggle */}
          <div className="space-y-2">
            <Label>Type</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={selectedType === "expense" ? "default" : "outline"}
                className={
                  selectedType === "expense"
                    ? "gradient-expense text-white border-none"
                    : "border-border/50"
                }
                onClick={() => {
                  setSelectedType("expense");
                  setValue("type", "expense");
                  setValue("categoryId", "");
                }}
              >
                Expense
              </Button>
              <Button
                type="button"
                variant={selectedType === "income" ? "default" : "outline"}
                className={
                  selectedType === "income"
                    ? "gradient-income text-white border-none"
                    : "border-border/50"
                }
                onClick={() => {
                  setSelectedType("income");
                  setValue("type", "income");
                  setValue("categoryId", "");
                }}
              >
                Income
              </Button>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("amount")}
              className="bg-background/50 border-border/50 text-lg font-semibold"
            />
            {errors.amount && (
              <p className="text-sm text-destructive">{errors.amount.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={watch("categoryId")}
              onValueChange={(val) => setValue("categoryId", val ?? "")}
            >
              <SelectTrigger className="bg-background/50 border-border/50">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent className="glass-card">
                {filteredCategories.map((cat) => (
                  <SelectItem key={cat._id} value={cat._id}>
                    <span className="flex items-center gap-2">
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-sm text-destructive">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Input
              id="description"
              placeholder="What was this for?"
              {...register("description")}
              className="bg-background/50 border-border/50"
            />
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              {...register("date")}
              className="bg-background/50 border-border/50"
            />
            {errors.date && (
              <p className="text-sm text-destructive">{errors.date.message}</p>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-border/50"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 gradient-primary text-white hover:opacity-90"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : editTransaction ? (
                "Update"
              ) : (
                "Add Transaction"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
