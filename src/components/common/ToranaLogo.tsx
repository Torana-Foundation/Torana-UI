import { cn } from '@/src/lib/utils';

export const TORANA_LOGO_SRC = '/assets/aistudio/ChatGPT_Image_Aug_3__2026__04_41_41_PM_078d1f7a.png';

interface ToranaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'seamless' | 'framed';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ToranaLogoProps['size']>, string> = {
  xs: 'h-4 w-4',
  sm: 'h-8 w-8 rounded-md p-1',
  md: 'h-10 w-10 rounded-lg p-1',
  lg: 'h-14 w-14',
};

export function ToranaLogo({ size = 'md', variant = 'seamless', className }: ToranaLogoProps) {
  return (
    <div
      className={cn(
        'shrink-0 overflow-hidden bg-black',
        variant === 'framed' && 'ring-1 ring-slate-900/10',
        SIZE_CLASSES[size],
        className
      )}
    >
      <img
        src={TORANA_LOGO_SRC}
        alt="Torana logo"
        className="h-full w-full object-contain"
      />
    </div>
  );
}
