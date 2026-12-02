export default function ScrollProgressBar({ progress }: { progress: number }) {
  return (
    <div
      className="fixed top-0 left-0 h-1 bg-gradient-to-r from-[#C9A84C] to-amber-400 z-[99999] transition-all duration-100 ease-out"
      style={{ width: `${progress}%` }}
      id="top-scroll-progress-bar"
    />
  );
}
