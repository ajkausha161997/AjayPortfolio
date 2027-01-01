import Link from "next/link";
export default function NotFound() {
  return <div className="wrap py-28"><h1 className="h1">This page doesn’t exist</h1><p className="my-6 text-lg text-mut">The address may be mistyped, or the page may have moved.</p><Link href="/" className="btn btn-hi">Go to the home page</Link></div>;
}
