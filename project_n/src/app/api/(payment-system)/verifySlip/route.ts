import { NextRequest, NextResponse } from "next/server";
import { textError } from "@/lib/api/routeHandler";

const EASYSLIP_VERIFY_URL = "https://developer.easyslip.com/api/v1/verify";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  try {
    const res = await fetch(EASYSLIP_VERIFY_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.EASYSLIP_TOKEN}` },
      body: formData,
    });
    const data = await res.json();
    return NextResponse.json({ data }, { status: 200 });
  } catch (error) {
    return textError(error);
  }
}
