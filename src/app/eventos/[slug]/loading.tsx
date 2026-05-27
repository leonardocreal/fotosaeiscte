import { Skeleton } from "@/components/ui/skeleton";

export default function EventLoading() {
  return (
    <main className="min-h-screen bg-[#06060a] px-4 py-6">
      <div className="mx-auto grid max-w-7xl gap-5">
        <Skeleton className="h-10 w-32 bg-white/10" />
        <Skeleton className="h-72 w-full bg-white/10" />
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <Skeleton key={index} className="mb-4 h-64 w-full bg-white/10" />
          ))}
        </div>
      </div>
    </main>
  );
}
