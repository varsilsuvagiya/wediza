/** Navigation fallback for admin pages, so request-time data loads inside a Suspense boundary. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl animate-pulse px-5 py-8 sm:px-8">
      <div className="h-8 w-48 rounded bg-black/[0.06]" />
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-black/[0.04]" />
        ))}
      </div>
    </div>
  );
}
