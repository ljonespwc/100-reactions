import { generationHandlers } from "@/lib/generation-api";
import { isHosted } from "@/lib/hosted";
import { hostedAllowance } from "@/lib/hosted-generation";

export const runtime = "nodejs";
export const GET = (request: Request) => isHosted() ? hostedAllowance(request) : generationHandlers.status(request);
