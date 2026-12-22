interface BarisSkeletonProps {
  kolom: number;
  baris?: number;
}

export default function BarisSkeleton({
  kolom,
  baris = 5,
}: BarisSkeletonProps) {
  return (
    <>
      {Array.from({ length: baris }, (_, i) => (
        <tr key={i} aria-hidden="true">
          {Array.from({ length: kolom }, (_, j) => (
            <td key={j} className="px-3 py-3">
              <div className="h-4 animate-pulse rounded bg-slate-300 motion-reduce:animate-none dark:bg-slate-700" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}