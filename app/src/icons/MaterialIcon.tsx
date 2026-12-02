import type { CSSProperties } from 'react';

interface MaterialIconProps {
  icon: string;
  className?: string;
  style?: CSSProperties;
}

export default function MaterialIcon({ icon, className = '', style }: MaterialIconProps) {
  return (
    <span className={`material-symbols-outlined ${className}`} style={style}>
      {icon}
    </span>
  );
}
