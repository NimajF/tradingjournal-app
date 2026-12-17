export default function JournalLoading() {
  return (
    <div
      className="mx-auto w-full max-w-7xl mt-2.5 pt-6 md:pt-8"
      role="status"
      aria-label="Loading journal"
    >
      <div className="h-8 w-56 rounded-md bg-hover motion-safe:animate-pulse" />
      <div className="mt-5 h-20 rounded-2xl bg-hover motion-safe:animate-pulse" />
      <div className="mt-6 h-72 rounded-xl bg-hover motion-safe:animate-pulse" />
    </div>
  );
}
