import Link from "next/link";
export default function MissingCrowd() { return <div className="collection-empty missing-crowd"><h1>This crowd couldn’t be found.</h1><Link href="/" className="collection-cta">Create your own 100 reactions</Link></div>; }
