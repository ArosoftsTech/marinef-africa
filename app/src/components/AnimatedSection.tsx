import { ReactNode, CSSProperties } from 'react';
import { useScrollAnimation, useAnimatedCounter } from '../hooks/useScrollAnimation';

const ANIMATION_STYLES = {
  fadeIn: {
    hidden: { opacity: 0, transform: 'translateY(20px)' },
    visible: { opacity: 1, transform: 'translateY(0)' },
    transition: { duration: 0.6 },
  },
  fadeInLeft: {
    hidden: { opacity: 0, transform: 'translateX(-30px)' },
    visible: { opacity: 1, transform: 'translateX(0)' },
    transition: { duration: 0.5 },
  },
  fadeInRight: {
    hidden: { opacity: 0, transform: 'translateX(30px)' },
    visible: { opacity: 1, transform: 'translateX(0)' },
    transition: { duration: 0.5 },
  },
  scaleIn: {
    hidden: { opacity: 0, transform: 'scale(0.9)' },
    visible: { opacity: 1, transform: 'scale(1)' },
    transition: { duration: 0.5 },
  },
} as const;

type AnimationVariant = keyof typeof ANIMATION_STYLES;

interface AnimatedSectionProps {
  children: ReactNode;
  variant?: AnimationVariant;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'span';
  delay?: number;
  threshold?: number;
}

export function AnimatedSection({
  children,
  variant = 'fadeIn',
  className = '',
  as: Tag = 'div',
  delay = 0,
  threshold,
}: AnimatedSectionProps) {
  const { ref, isVisible } = useScrollAnimation<HTMLDivElement>({ threshold });
  const anim = ANIMATION_STYLES[variant];

  const style: CSSProperties = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translateY(0) translateX(0) scale(1)' : anim.hidden.transform,
    transition: `all ${anim.transition.duration}s cubic-bezier(0.16, 1, 0.3, 1)`,
    transitionDelay: `${delay}ms`,
    willChange: 'opacity, transform',
  };

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}

/**
 * AnimatedCounter: renders a number that animates from 0 to target
 */
export function AnimatedCounter({
  target,
  suffix = '',
  prefix = '',
  className = '',
  duration = 1500,
}: {
  target: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  duration?: number;
}) {
  const { count, ref } = useAnimatedCounter(target, duration);

  return (
    <span ref={ref} className={className}>
      {prefix}{count.toLocaleString('fr-FR')}{suffix}
    </span>
  );
}
