export const metadata = { robots: { index: false, follow: false } };
// Every /admin page needs a live database connection, which doesn't exist at `next build` time.
// This forces Next.js to render them on demand (when a real request comes in) instead of trying
// to pre-build them, which would fail with "DATABASE_URL is not set".
export const dynamic = "force-dynamic";
export default function AdminLayout({ children }: { children: React.ReactNode }) { return children; }
