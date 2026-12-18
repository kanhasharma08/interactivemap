// Site configuration — one entry per site slug
// Add new sites here as you expand

// Original (non-transparent) layouts remain in Supabase Storage: maps_images/<site>/layouts/


export interface MapVariant {
  id: string;
  label: string;
  mapImage: string;  // path relative to /public
  offsetX?: number;  // horizontal shift in SVG px
  offsetY?: number;  // vertical shift in SVG px (negative = move image up)
  scaleX?: number;   // horizontal scale multiplier (default 1)
  scaleY?: number;   // vertical scale multiplier (default 1)
}

/** Used for multi-project sites that share one map (e.g. Suncity = Extension + Anantam) */
export interface SiteLogoEntry {
  path: string;        // /public path to logo image
  label: string;       // sub-project name shown below logo
  reraNumber: string;  // RERA number for this sub-project
}

export interface SiteConfig {
  name: string;
  slug: string;
  mapImage: string;      // path relative to /public (default / fallback)
  svgW: number;          // intrinsic width of the map image in px
  svgH: number;          // intrinsic height of the map image in px
  logoPath?: string;     // optional single per-site logo
  logos?: SiteLogoEntry[]; // optional multiple logos for multi-project sites
  metaTitle: string;
  metaDescription: string;
  reraNumber?: string;   // single RERA (used when logos[] is absent)
  mapVariants?: MapVariant[]; // optional list of map image variants to switch between
  location?: string;     // shown on the All Maps page
  northDeg?: number;     // where north points on the layout image, clockwise from 'up' (0 = north-up)
  cardLogos?: string[];  // logo(s) for the light All Maps cards (dark-ink versions)
}

// Layout images: same pixel size and content as the originals in Supabase Storage
// (maps_images/*/layouts/), with only the white page background made transparent.
// Plot coordinates and variant offsets are therefore unchanged.
export const SITE_CONFIGS: Record<string, SiteConfig> = {
  mangalamcity: {
    name: 'Mangalam City',
    slug: 'mangalamcity',
    mapImage: '/layouts/mangalam-hq-transparent.webp',  // default is now the HQ map
    svgW: 4762,
    svgH: 6735,
    logoPath: '/mangalam-logo.png',
    metaTitle: 'Mangalam City',
    metaDescription: 'Explore premium residential plots in Mangalam City, Rajnandgaon. Interactive sales map with real-time availability, plot details, and pricing.',
    reraNumber: 'PCGRERA081024001839',
    location: 'Rajnandgaon, Chhattisgarh',
    cardLogos: ['/mangalam-logo-light.png'],
    northDeg: 270,  // N arrow on the plan points left
    mapVariants: [
      { id: 'hq',       label: 'Map 1 (HQ)',      mapImage: '/layouts/mangalam-hq-transparent.webp', offsetX: 20, offsetY: 530, scaleX: 0.9933, scaleY: 0.8419 },
      { id: 'original', label: 'Map 2 (Original)', mapImage: '/layouts/mangalam-original-transparent.webp',    offsetX: 0,  offsetY: 0,   scaleX: 1,      scaleY: 1      },
    ],
  },
  bhaavbhumi: {
    name: 'Bhaavbhumi',
    slug: 'bhaavbhumi',
    mapImage: '/layouts/bhaavbhumi-transparent.webp',
    svgW: 3573,
    svgH: 5031,
    logoPath: '/bhaavbhumi-logo.png',
    metaTitle: 'Bhaavbhumi',
    metaDescription: 'Explore premium residential plots in Bhaavbhumi, Rajnandgaon. Interactive sales map with real-time availability, plot details, and pricing.',
    reraNumber: 'PCGRERA230224001734',
    location: 'Rajnandgaon, Chhattisgarh',
    cardLogos: ['/bhaavbhumi-logo-trimmed.png'],
    northDeg: 180,  // N arrow on the plan points down
  },
  suncity: {
    name: 'Suncity',
    slug: 'suncity',
    mapImage: '/layouts/suncity-transparent.webp',
    svgW: 5247,
    svgH: 4176,
    metaTitle: 'Suncity — Mahavir Group',
    location: 'Rajnandgaon, Chhattisgarh',
    cardLogos: ['/extension-light.png', '/anantam-light.png'],
    northDeg: 270,  // N arrow on the plan points left
    metaDescription: 'Explore premium residential plots in Suncity, Rajnandgaon. Interactive sales map for Suncity Extension and Suncity Anantam with real-time availability, plot details, and pricing.',
    logos: [
      {
        path: '/extension.png',
        label: 'Suncity Extension',
        reraNumber: 'PCGRERA200226002044',
      },
      {
        path: '/anantam.png',
        label: 'Suncity Anantam',
        reraNumber: 'PCGRERA251124001853',
      },
    ],
  },
  dtc: {
    name: 'Durg Trade Center',
    slug: 'dtc',
    // Original site plan (DTC_SITE_PLAN.pdf, 4960×3509) with the white page removed
    // (transparent) and cropped to the site — offset (126,140) from the PDF image.
    mapImage: '/dtc/dtc-layout.webp',
    svgW: 4746,
    svgH: 3304,
    logoPath: '/dtc-logo-white.svg',  // vector logo, white for the dark header pill / cards
    metaTitle: 'DTC — Durg Trade Center',
    metaDescription: 'Explore commercial shops at DTC — Durg Trade Center, a project by Mahavir Group. Interactive sales map with real-time availability, shop details, and pricing.',
    reraNumber: 'PCGRERA131221001304',
    location: 'Durg, Chhattisgarh',
    cardLogos: ['/dtc-logo.svg'],
    northDeg: 0,  // plan is north-up
  },
};

export const DEFAULT_SITE: SiteConfig = SITE_CONFIGS['mangalamcity'];

export function getSiteConfig(slug: string): SiteConfig {
  return SITE_CONFIGS[slug] ?? DEFAULT_SITE;
}
