import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/auth/session";

// The list doesn't carry the notes, the trade modal fetches them here
export async function GET(
  _req: NextRequest,
  ctx: RouteContext<"/api/trades/[tradeId]/notes">,
) {
  const user = await getAuthUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const { tradeId } = await ctx.params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trades")
    .select("notes")
    .eq("id", tradeId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return new Response("Could not load notes", { status: 500 });
  if (!data) return new Response("Trade not found", { status: 404 });

  // The browser never keeps it, the modal holds its own copy
  return Response.json(
    { notes: data.notes },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
