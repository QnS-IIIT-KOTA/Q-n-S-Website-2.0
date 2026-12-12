import type { ImgHTMLAttributes } from 'react';
import { assets } from '../content/assets.gen';

type Props = {
  asset: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt'>;

/** Responsive <picture> (AVIF → WebP) from the generated asset manifest. Reserves space to avoid CLS. */
export function Picture({ asset, alt, sizes = '100vw', priority, style, ...img }: Props) {
  const a = assets[asset];
  if (!a) return null;
  const srcset = (ext: string) => a.widths.map((w) => `${a.base}-${w}.${ext} ${w}w`).join(', ');
  const w = a.widths[a.widths.length - 1];
  return (
    <picture>
      <source type="image/avif" srcSet={srcset('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset('webp')} sizes={sizes} />
      <img
        src={`${a.base}-${a.widths[0]}.webp`}
        alt={alt}
        width={w}
        height={Math.round(w / a.ratio)}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...{ fetchpriority: priority ? 'high' : undefined }} // lowercase: React 18 doesn't know fetchPriority
        style={{ backgroundColor: a.color, backgroundImage: `url(${a.blur})`, backgroundSize: 'cover', ...style }}
        {...img}
      />
    </picture>
  );
}

export const assetUrl = (asset: string, width?: number) => {
  const a = assets[asset];
  if (!a) return '';
  return `${a.base}-${width ?? a.widths[a.widths.length - 1]}.webp`;
};
