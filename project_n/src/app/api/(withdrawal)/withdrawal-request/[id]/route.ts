import { NextResponse } from "next/server";
import { requireStoreOwner } from "@/lib/api/auth";
import { jsonError, withErrorHandler } from "@/lib/api/routeHandler";
import { getStoreBalance } from "../../withdrawable";

// Amount a store can withdraw (id = storeId)
export const GET = withErrorHandler<{ id: string }>(async (_request, { id }) => {
  await requireStoreOwner(id);
  const { amount } = await getStoreBalance(Number(id));

  return NextResponse.json({ success: true, amount });
}, jsonError({ success: false, error: "Approval failed" }));
