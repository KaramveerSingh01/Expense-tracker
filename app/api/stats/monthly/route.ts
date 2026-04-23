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

// GET /api/stats/monthly
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = await getDb();

    // Get last 12 months
    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const startDate = twelveMonthsAgo.toISOString().slice(0, 10);

    const pipeline = [
      {
        $match: {
          userId: user.id,
          date: { $gte: startDate },
        },
      },
      {
        $addFields: {
          month: { $substr: ["$date", 0, 7] },
        },
      },
      {
        $group: {
          _id: "$month",
          income: {
            $sum: {
              $cond: [{ $eq: ["$type", "income"] }, "$amount", 0],
            },
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ["$type", "expense"] }, "$amount", 0],
            },
          },
        },
      },
      { $sort: { _id: 1 as const } },
    ];

    const results = await db.collection("transactions").aggregate(pipeline).toArray();

    const data = results.map((r) => ({
      month: r._id,
      income: r.income,
      expense: r.expense,
    }));

    return NextResponse.json(data);
  } catch (error) {
    console.error("Monthly trend error:", error);
    return NextResponse.json({ error: "Failed to fetch monthly stats" }, { status: 500 });
  }
}
