export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f3] px-4">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#0f5c4d]/25 border-t-[#0f5c4d]" />
        <p className="text-xs font-semibold text-stone-600">
          Loading ScholarSetu…
        </p>
      </div>
    </div>
  );
}
