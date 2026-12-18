interface WaveDividerProps {
  fillClass?: string;
  flip?: boolean;
  className?: string;
}

export default function WaveDivider({
  fillClass = 'fill-cream-100',
  flip = false,
  className = '',
}: WaveDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none pointer-events-none select-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={`block w-[calc(100%+2px)] -ml-px h-6 sm:h-10 lg:h-12 -mb-[2px] ${fillClass}`}
      >
        <path d="M0,38 C180,68 360,10 560,34 C760,58 940,14 1140,36 C1280,50 1380,32 1440,22 L1440,76 L0,76 Z" />
      </svg>
    </div>
  );
}
