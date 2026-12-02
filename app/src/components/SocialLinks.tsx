import { MessageCircle } from 'lucide-react';
import { FacebookIcon, TwitterIcon, LinkedinIcon } from '../icons/BrandIcons';

interface SocialLinksProps {
  className?: string;
  iconClassName?: string;
  variant?: 'header' | 'footer';
}

export function SocialLinks({ className = '', iconClassName = '', variant = 'header' }: SocialLinksProps) {
  const links = [
    {
      name: 'Facebook',
      href: 'https://facebook.com/marinef.africa',
      icon: FacebookIcon,
      color: 'hover:text-[#1877F2]'
    },
    {
      name: 'WhatsApp',
      href: 'https://wa.me/2250710020800',
      icon: MessageCircle,
      color: 'hover:text-[#25D366]'
    },
    {
      name: 'LinkedIn',
      href: 'https://linkedin.com/company/marinef-africa',
      icon: LinkedinIcon,
      color: 'hover:text-[#0A66C2]'
    },
    {
      name: 'Twitter',
      href: 'https://twitter.com/marinef_africa',
      icon: TwitterIcon,
      color: 'hover:text-[#1DA1F2]'
    }
  ];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <a
            key={link.name}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            title={link.name}
            className={`transition-all duration-300 flex items-center justify-center rounded-full border ${
              variant === 'header' 
                ? 'border-white/20 text-gray-300 hover:scale-105 hover:bg-white/10 p-1.5' 
                : 'border-white/10 bg-[#0d2338] text-gray-400 hover:text-[#C9A84C] hover:border-[#C9A84C]/50 hover:scale-110 p-2'
            } ${link.color} ${iconClassName}`}
          >
            <Icon className={variant === 'header' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5'} />
          </a>
        );
      })}
    </div>
  );
}
