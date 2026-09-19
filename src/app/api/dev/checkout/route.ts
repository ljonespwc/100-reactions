import { localCheckoutHandlers } from "@/lib/local-checkout";
export const runtime = "nodejs";
export const { POST, GET } = localCheckoutHandlers();
