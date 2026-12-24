import Image from 'next/image';

interface BrandLogoProps {
  size?: number;
  className?: string;
  alt?: string;
  priority?: boolean;
}

export default function BrandLogo({
  size = 40,
  className = '',
  alt = 'Logo Granja Jara',
  priority = false,
}: BrandLogoProps) {
  return (
    <Image
      src="/images/logo-granja-jara.png"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={`object-contain select-none shrink-0 ${className}`}
    />
  );
}
