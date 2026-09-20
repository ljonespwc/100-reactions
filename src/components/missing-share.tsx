"use client";

import { notFound } from "next/navigation";

// Throw at the client boundary (also server-rendered) to avoid the development
// RSC profiler's invalid timing for rejected Server Components: next.js#86060.
export default function MissingShare(): never { notFound(); }
