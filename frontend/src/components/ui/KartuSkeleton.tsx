interface KartuSkeletonProps {
  jumlah?: number;
}

export default function KartuSkeleton({
  jumlah = 3,
}: KartuSkeletonProps) {
  return (
    <ul aria-hidden="true" className="list-none space-y-3">
      {Array.from({ length: jumlah }, (_, i) => (
        <li
          key={i}
          className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="h-4 w-1/3 animate-pulse motion-reduce:animate-none rounded bg-slate-400 dark:bg-slate-700" />
          <div className="mt-3 h-4 w-full animate-pulse motion-reduce:animate-none rounded bg-slate-300 dark:bg-slate-700" />
          <div className="mt-2 h-4 w-2/3 animate-pulse motion-reduce:animate-none rounded bg-slate-400 dark:bg-slate-700" />
        </li>
      ))}
    </ul>
  );
}