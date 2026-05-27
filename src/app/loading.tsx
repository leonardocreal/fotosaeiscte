import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#06060a] px-4 py-8">
      <div className="mx-auto grid max-w-7xl gap-6">
        <Skeleton className="h-72 w-full bg-white/10" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-80 w-full bg-white/10" />
          ))}
        </div>
      </div>
    </main>
  );
}
