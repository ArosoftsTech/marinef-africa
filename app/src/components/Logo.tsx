
interface LogoProps {
  className?: string;
  variant?: 'full' | 'symbol' | 'horizontal';
}

const LOGO_SRC: Record<string, string> = {
  horizontal: '/logo-title-white Africa.svg',
  symbol: '/logo Marinf icon.svg',
  full: '/logo Marinf icon.svg',
};

export function Logo({ className = "", variant = "full" }: LogoProps) {
  const src = LOGO_SRC[variant] || LOGO_SRC.full;
  return (
    <img
      src={src}
      className={className}
      alt="Marine Foundation Africa"
      style={{ display: 'block' }}
    />
  );
}
