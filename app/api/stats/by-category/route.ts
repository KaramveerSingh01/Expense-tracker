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

// GET /api/stats/by-category
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "expense";
    const start_date = searchParams.get("start_date");
    const end_date = searchParams.get("end_date");

    const db = await getDb();
    const filter: Record<string, unknown> = { userId: user.id, type };
    if (start_date || end_date) {
      filter.date = {};
      if (start_date) (filter.date as Record<string, string>).$gte = start_date;
      if (end_date) (filter.date as Record<string, string>).$lte = end_date;
    }

    const pipeline = [
      { $match: filter },
      {
        $group: {
          _id: "$categoryId",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 as const } },
    ];

    const results = await db.collection("transactions").aggregate(pipeline).toArray();

    // Enrich with category details
    const categories = await db
      .collection("categories")
      .find({ userId: user.id })
      .toArray();
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c]));

    const enriched = results.map((r) => ({
      ...r,
      category: categoryMap.get(r._id) || { name: "Unknown", icon: "📦", color: "#64748b" },
    }));

    return NextResponse.json(enriched);
  } catch (error) {
    console.error("By category error:", error);
    return NextResponse.json({ error: "Failed to fetch category stats" }, { status: 500 });
  }
}
