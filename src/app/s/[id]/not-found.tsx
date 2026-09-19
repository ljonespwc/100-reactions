import Link from "next/link";
export default function MissingCrowd() { return <div className="collection-empty"><h1>This crowd couldn’t be found.</h1><p>Check the shared link, or create a crowd of your own.</p><Link href="/" className="collection-cta">Try your own event</Link></div>; }
