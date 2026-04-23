import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";

const DEFAULT_CATEGORIES = [
  { name: "Food & Dining", icon: "🍔", color: "#f97316" },
  { name: "Transportation", icon: "🚗", color: "#3b82f6" },
  { name: "Shopping", icon: "🛍️", color: "#ec4899" },
  { name: "Entertainment", icon: "🎬", color: "#8b5cf6" },
  { name: "Bills & Utilities", icon: "💡", color: "#eab308" },
  { name: "Healthcare", icon: "🏥", color: "#ef4444" },
  { name: "Education", icon: "📚", color: "#06b6d4" },
  { name: "Groceries", icon: "🛒", color: "#22c55e" },
  { name: "Rent", icon: "🏠", color: "#a855f7" },
  { name: "Salary", icon: "💰", color: "#10b981" },
  { name: "Freelance", icon: "💻", color: "#6366f1" },
  { name: "Investments", icon: "📈", color: "#14b8a6" },
  { name: "Other", icon: "📦", color: "#64748b" },
];

async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) return null;
  return session.user;
}

// GET /api/categories
export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = await getDb();
    const categories = await db
      .collection("categories")
      .find({ userId: user.id })
      .sort({ name: 1 })
      .toArray();

    // Seed default categories if none exist
    if (categories.length === 0) {
      const defaults = DEFAULT_CATEGORIES.map((cat) => ({
        ...cat,
        userId: user.id,
      }));
      await db.collection("categories").insertMany(defaults);
      const seeded = await db
        .collection("categories")
        .find({ userId: user.id })
        .sort({ name: 1 })
        .toArray();
      return NextResponse.json(seeded);
    }

    return NextResponse.json(categories);
  } catch (error) {
    console.error("GET categories error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}

// POST /api/categories
export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, icon, color } = body;

    if (!name || !icon || !color) {
      return NextResponse.json({ error: "Name, icon, and color are required" }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.collection("categories").insertOne({
      userId: user.id,
      name,
      icon,
      color,
    });

    const category = await db.collection("categories").findOne({ _id: result.insertedId });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("POST categories error:", error);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
