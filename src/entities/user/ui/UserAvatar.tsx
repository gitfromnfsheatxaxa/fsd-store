import Image from 'next/image';
import { cn } from '@/lib/utils';

const SIZES = { sm: 28, md: 36, lg: 56 } as const;

interface UserAvatarProps {
    name: string;
    src?: string | null;
    size?: keyof typeof SIZES;
    className?: string;
}

/** Initials carry the identity when the image is missing or still loading. */
function initialsOf(name: string): string {
    return name
        .split(' ')
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

/**
 * The avatar is decorative here — every use site sits beside the user's name in text, so
 * `alt=""` keeps a screen reader from announcing the same name twice.
 */
export function UserAvatar({ name, src, size = 'md', className }: UserAvatarProps) {
    const px = SIZES[size];

    return (
        <span
            className={cn(
                'relative grid shrink-0 place-items-center overflow-hidden rounded-full',
                'bg-[var(--color-bg-elevated)] ring-1 ring-[var(--color-border)]',
                className,
            )}
            style={{ width: px, height: px }}
        >
            <span
                aria-hidden
                className="absolute text-[0.65em] font-semibold text-[var(--color-text-muted)]"
            >
                {initialsOf(name)}
            </span>
            {src && (
                <Image
                    src={src}
                    alt=""
                    width={px}
                    height={px}
                    className="relative size-full object-cover"
                    unoptimized
                />
            )}
        </span>
    );
}
