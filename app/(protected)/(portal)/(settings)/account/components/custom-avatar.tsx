import Image from 'next/image';

import { cn } from '@/lib/utils';

import type { Profile } from '../schemas';

type CustomAvatarProps = {
  profile: Profile;
  className?: string;
};

const CustomAvatar = ({ profile: { name, image }, className }: CustomAvatarProps) => (
  <span
    aria-hidden="true"
    className={cn(
      'flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-lg font-medium text-foreground',
      className,
    )}
  >
    {image ? (
      <Image src={image} alt="" width={48} height={48} className="size-full object-cover" />
    ) : (
      name.trim().charAt(0).toUpperCase()
    )}
  </span>
);

export default CustomAvatar;
