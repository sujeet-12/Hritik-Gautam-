export type BrandLogoId =
  | 'blender'
  | 'androidstudio'
  | 'figma'
  | 'threejs'
  | 'unity'
  | 'react';

interface BrandLogoProps {
  brand: BrandLogoId;
  size?: number;
}

const BRAND_LOGO_MAP: Record<
  BrandLogoId,
  { src: string; alt: string; frameClass: string; wide?: boolean }
> = {
  blender: {
    src: '/assets/logos/blender.svg',
    alt: 'Blender official logo',
    frameClass: 'bg-white border border-[#1C1917]/10',
  },
  androidstudio: {
    src: '/assets/logos/androidstudio.svg',
    alt: 'Android Studio official logo',
    frameClass: 'bg-white border border-[#1C1917]/10',
  },
  figma: {
    src: '/assets/logos/figma.svg',
    alt: 'Figma official logo',
    frameClass: 'bg-white border border-[#1C1917]/10',
  },
  threejs: {
    src: '/assets/logos/threejs.svg',
    alt: 'Three.js official logo',
    frameClass: 'bg-white border border-[#1C1917]/10',
  },
  unity: {
    src: '/assets/logos/unity.svg',
    alt: 'Unity official logo',
    frameClass: 'bg-white border border-[#1C1917]/10',
    wide: true,
  },
  react: {
    src: '/assets/logos/react.svg',
    alt: 'React official logo',
    frameClass: 'bg-[#141821] border border-white/15',
  },
};

export function BrandLogo({ brand, size = 44 }: BrandLogoProps) {
  const cfg = BRAND_LOGO_MAP[brand];
  const width = cfg.wide ? Math.round(size * 1.45) : size;

  return (
    <div
      className={`rounded-2xl p-1.5 inline-flex items-center justify-center shrink-0 shadow-xs ${cfg.frameClass}`}
      style={{ width, height: size }}
    >
      <img
        src={cfg.src}
        alt={cfg.alt}
        decoding="async"
        className="w-full h-full object-contain select-none"
      />
    </div>
  );
}
