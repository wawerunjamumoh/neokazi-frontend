import { ImageLoader } from '@angular/common';

/** Sizes generated from the original hero asset (see public/hero-image1-*.webp). */
const HERO_WIDTHS = [768, 1280, 1920];

/**
 * The hero image is pre-rendered to a few fixed widths at build-of-assets time,
 * so the default loader (which would invent a URL per requested width) cannot
 * work. Map a requested width onto the matching file instead.
 */
export const heroImageLoader: ImageLoader = ({ src, width }) => {
  if (src.startsWith('hero-image1') && width !== undefined && HERO_WIDTHS.includes(width)) {
    return `hero-image1-${width}.webp`;
  }
  return src;
};
