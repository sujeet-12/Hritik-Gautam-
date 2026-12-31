interface AndroidPhoneMockupProps {
  src: string;
  alt: string;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
  showShadow?: boolean;
  tone?: 'obsidian' | 'titanium';
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Realistic CSS Android smartphone hardware frame with side power/volume buttons,
 * punch-hole front camera, subtle glass sheen, speaker slit, and bottom gesture bar.
 */
export function AndroidPhoneMockup({
  src,
  alt,
  className = '',
  onClick,
  ariaLabel,
  showShadow = true,
  tone = 'obsidian',
  size = 'md',
}: AndroidPhoneMockupProps) {
  const frameOuter =
    tone === 'titanium'
      ? 'bg-gradient-to-b from-[#403E47] via-[#222028] to-[#34323B] ring-white/30'
      : 'bg-gradient-to-b from-[#2A2830] via-[#131217] to-[#1D1B22] ring-white/18';

  const padClass = size === 'lg' ? 'p-[6px] sm:p-[7px]' : size === 'sm' ? 'p-[4px]' : 'p-[5px]';
  const radiusOuter = size === 'lg' ? 'rounded-[30px]' : size === 'sm' ? 'rounded-[20px]' : 'rounded-[25px]';
  const radiusInner = size === 'lg' ? 'rounded-[24px]' : size === 'sm' ? 'rounded-[16px]' : 'rounded-[20px]';
  const camSize = size === 'lg' ? 'w-2.5 h-2.5 top-[10px]' : size === 'sm' ? 'w-1.5 h-1.5 top-[7px]' : 'w-2 h-2 top-[8px]';
  const pillW = size === 'lg' ? 'w-14 h-[3px]' : size === 'sm' ? 'w-8 h-[2px]' : 'w-11 h-[2.5px]';

  const content = (
    <>
      {/* Side Hardware Buttons (Right side: volume rocker + power) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[2.5px] top-[20%] w-[2.5px] h-[14%] rounded-r-full bg-[#3A3842] shadow-sm"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[2.5px] top-[38%] w-[2.5px] h-[8%] rounded-r-full bg-[#4A4754] shadow-sm"
      />
      {/* Left-edge subtle antenna line */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[2px] top-[24%] w-[2px] h-[6%] rounded-l-full bg-[#302E38]"
      />

      {/* Screen Glass Area */}
      <span
        className={`relative block w-full h-full overflow-hidden bg-[#0A0A0D] ${radiusInner}`}
      >
        {/* Top micro speaker slit */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[2px] left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-black/80 z-20"
        />

        {/* Android Punch-Hole Camera */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-full bg-[#09090B] ring-1 ring-white/25 z-20 flex items-center justify-center ${camSize}`}
        >
          <span className="w-[45%] h-[45%] rounded-full bg-[#1E293B]" />
        </span>

        {/* Actual Screenshot */}
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          className="w-full h-full object-cover object-top"
        />

        {/* Subtle diagonal glass reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(128deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0.03)_26%,transparent_48%)] z-10"
        />

        {/* Android Gesture Navigation Pill */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 inset-x-0 flex justify-center z-20"
        >
          <span className={`rounded-full bg-white/75 shadow-sm ${pillW}`} />
        </span>
      </span>
    </>
  );

  const sharedClasses = `relative block ${radiusOuter} ${frameOuter} ${padClass} ring-1 transition-transform duration-300 ease-out ${
    showShadow ? 'shadow-[0_26px_46px_-14px_rgba(12,11,16,0.62)]' : ''
  } ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? alt}
        className={`${sharedClasses} cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500`}
      >
        {content}
      </button>
    );
  }

  return <div className={sharedClasses}>{content}</div>;
}
