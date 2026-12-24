export default function TradeLoading() {
  return (
    <div
      className="mx-auto w-full max-w-3xl mt-2.5 pt-6 md:pt-8"
      role="status"
      aria-label="Loading trade"
    >
      <div className="h-8 w-64 rounded-md bg-hover motion-safe:animate-pulse" />
      <div className="mt-4 h-5 w-40 rounded-md bg-hover motion-safe:animate-pulse" />
      <div className="mt-8 h-96 rounded-xl bg-hover motion-safe:animate-pulse" />
    </div>
  );
}
