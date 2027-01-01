import { NextRequest } from "next/server";
import { submitToIndexNow } from "@/lib/indexnow";
import { withRole } from "@/lib/api-guard";

export const POST = withRole("ADMIN", async (request: NextRequest) => {
  try {
    const body = await request.json();
    const urls = body?.urls;
    if (!Array.isArray(urls) || urls.length === 0 || !urls.every((u): u is string => typeof u === "string")) {
      return Response.json({ error: "urls array of strings required" }, { status: 400 });
    }

    const result = await submitToIndexNow(urls);
    if (!result.ok) {
      const status = result.status >= 400 && result.status < 500 ? result.status : 502;
      return Response.json(
        { success: false, status: result.status, error: result.error },
        { status }
      );
    }

    return Response.json({ success: true, status: result.status, submitted: result.submitted });
  } catch (err) {
    console.error("IndexNow API error:", err);
    return Response.json({ error: "Failed to submit to IndexNow" }, { status: 500 });
  }
});
