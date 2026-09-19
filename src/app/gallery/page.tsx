import { Suspense } from "react";
import Collection from "@/components/collection";
export default function GalleryPage() { return <Suspense fallback={<p className="collection-loading">Opening the collection…</p>}><Collection mode="gallery" /></Suspense>; }
