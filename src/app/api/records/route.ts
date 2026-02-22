import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const records = await prisma.record.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const data = await request.json();

  const record = await prisma.record.create({
    data: {
      userId: session.user.id,
      contactName: data.contactName,
      phone: data.phone || "",
      type: data.type,
      amount: data.amount,
      direction: data.direction,
      date: new Date(data.date),
      remark: data.remark || "",
    },
  });

  return NextResponse.json(record);
}
