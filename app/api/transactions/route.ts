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

// GET /api/transactions
export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const category_id = searchParams.get("category_id");
    const type = searchParams.get("type");
    const start_date = searchParams.get("start_date");
    const end_date = searchParams.get("end_date");
    const search = searchParams.get("search");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    const db = await getDb();
    const filter: Record<string, unknown> = { userId: user.id };

    if (category_id) filter.categoryId = category_id;
    if (type) filter.type = type;
    if (start_date || end_date) {
      filter.date = {};
      if (start_date) (filter.date as Record<string, string>).$gte = start_date;
      if (end_date) (filter.date as Record<string, string>).$lte = end_date;
    }
    if (search) {
      filter.description = { $regex: search, $options: "i" };
    }

    const total = await db.collection("transactions").countDocuments(filter);
    const transactions = await db
      .collection("transactions")
      .find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(offset)
      .limit(limit)
      .toArray();

    // Enrich with category data
    const categoryIds = [...new Set(transactions.map((t) => t.categoryId))];
    const categories = await db
      .collection("categories")
      .find({ userId: user.id })
      .toArray();
    const categoryMap = new Map(categories.map((c) => [c._id.toString(), c]));

    const enriched = transactions.map((t) => ({
      ...t,
      category: categoryMap.get(t.categoryId) || null,
    }));

    return NextResponse.json({ transactions: enriched, total, limit, offset });
  } catch (error) {
    console.error("GET transactions error:", error);
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}

// POST /api/transactions
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { categoryId, amount, type, description, date } = body;

    if (!categoryId || !amount || !type || !date) {
      return NextResponse.json(
        { error: "categoryId, amount, type, and date are required" },
        { status: 400 }
      );
    }

    if (!["income", "expense"].includes(type)) {
      return NextResponse.json({ error: 'Type must be "income" or "expense"' }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.collection("transactions").insertOne({
      userId: user.id,
      categoryId,
      amount: parseFloat(amount),
      type,
      description: description || "",
      date,
      createdAt: new Date().toISOString(),
    });

    const transaction = await db.collection("transactions").findOne({ _id: result.insertedId });

    // Enrich with category
    const category = await db
      .collection("categories")
      .find({ userId: user.id })
      .toArray();
    const categoryMap = new Map(category.map((c) => [c._id.toString(), c]));

    return NextResponse.json(
      { ...transaction, category: categoryMap.get(transaction?.categoryId) || null },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST transactions error:", error);
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
  }
}
