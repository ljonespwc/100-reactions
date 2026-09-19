import { generationHandlers } from "@/lib/generation-api";
import { isHosted } from "@/lib/hosted";
import { hostedReact } from "@/lib/hosted-generation";

export const runtime = "nodejs";
export const maxDuration = 20;
export const POST = (request: Request) => isHosted() ? hostedReact(request) : generationHandlers.POST(request);
