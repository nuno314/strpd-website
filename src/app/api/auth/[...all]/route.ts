import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";

const handler = toNextJsHandler(auth);

function wrap(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await fn(req);
    } catch (error) {
      console.error("[auth]", error);
      const message = error instanceof Error ? error.message : "Auth failed";
      return Response.json({ message, code: "AUTH_ERROR" }, { status: 500 });
    }
  };
}

export const GET = wrap(handler.GET);
export const POST = wrap(handler.POST);
