import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) return null;
  return session.user;
}

// GET /api/stats/summary
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const start_date = searchParams.get("start_date");
    const end_date = searchParams.get("end_date");

    const db = await getDb();
    const filter: Record<string, unknown> = { userId: user.id };
    if (start_date || end_date) {
      filter.date = {};
      if (start_date) (filter.date as Record<string, string>).$gte = start_date;
      if (end_date) (filter.date as Record<string, string>).$lte = end_date;
    }

    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ];

    const results = await db.collection("transactions").aggregate(pipeline).toArray();

    const income = results.find((r) => r._id === "income")?.total || 0;
    const expense = results.find((r) => r._id === "expense")?.total || 0;
    const incomeCount = results.find((r) => r._id === "income")?.count || 0;
    const expenseCount = results.find((r) => r._id === "expense")?.count || 0;

    return NextResponse.json({
      income,
      expense,
      balance: income - expense,
      transaction_count: incomeCount + expenseCount,
    });
  } catch (error) {
    console.error("Summary error:", error);
    return NextResponse.json({ error: "Failed to fetch summary" }, { status: 500 });
  }
}
