import { useEffect, useState, type ReactNode } from 'react';

/**
 * Wraps recharts ResponsiveContainer and defers rendering by one frame
 * so the DOM has settled and the container has valid dimensions.
 * This prevents the "width(-1) and height(-1)" console warning
 * that occurs when charts mount in freshly rendered tab panels.
 */
export function SafeChartContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={className}>
      {ready ? (
        children
      ) : (
        <div className="flex items-center justify-center h-full text-gray-500 text-[9px] font-mono">
          Chargement...
        </div>
      )}
    </div>
  );
}
