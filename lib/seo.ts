import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from './site';

export const OG_IMAGE_PATH = '/opengraph-image';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  'Theophilus Paintsil, Senior Software Engineer. Technical Delivery, Application Security and DevSecOps.';

/**
 * The home page title: the name, then the professional title. Kept under
 * about 60 characters so search results show it whole; the specialisations
 * are in the description, the page and the structured data.
 */
export const HOME_TITLE = 'Theophilus Paintsil | Senior Software Engineer';

export const HOME_DESCRIPTION =
  'Senior software engineer in Ghana with 8+ years building web, mobile and cloud systems, developing deeper expertise in application security and DevSecOps.';

/** Google shortens descriptions past about this length. Tests enforce it. */
export const MAX_DESCRIPTION_LENGTH = 160;

type OpenGraphImages = NonNullable<NonNullable<Metadata['openGraph']>['images']>;

export const DEFAULT_OG_IMAGE: OpenGraphImages = [
  {
    url: OG_IMAGE_PATH,
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    alt: OG_IMAGE_ALT,
  },
];

type PageSocialMetadataOptions = {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  images?: OpenGraphImages;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
};

function formatOpenGraphTitle(title: string) {
  const suffix = ` | ${SITE_NAME}`;
  if (title.includes(SITE_NAME)) return title;
  return `${title}${suffix}`;
}

/** Twitter/X cards take the same images, keeping each image's alt text. */
function getTwitterImages(images: OpenGraphImages = DEFAULT_OG_IMAGE) {
  const list = Array.isArray(images) ? images : [images];

  return list.map((image) => {
    if (typeof image === 'string') return image;
    if (image instanceof URL) return image.toString();
    return image.alt
      ? { url: image.url.toString(), alt: image.alt }
      : image.url.toString();
  });
}

export function getPageSocialMetadata(
  options: PageSocialMetadataOptions,
): Pick<Metadata, 'openGraph' | 'twitter'> {
  const {
    title,
    description,
    path,
    type = 'website',
    images = DEFAULT_OG_IMAGE,
    publishedTime,
    modifiedTime,
    authors,
  } = options;

  const openGraphTitle = formatOpenGraphTitle(title);
  const url = path.startsWith('http') ? path : `${SITE_URL}${path}`;

  return {
    openGraph: {
      title: openGraphTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_GB',
      type,
      images,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      ...(authors ? { authors } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: openGraphTitle,
      description,
      images: getTwitterImages(images),
    },
  };
}

/**
 * Title, description, canonical URL and social cards for a page.
 *
 * `title` is completed by the layout template ("About" becomes
 * "About | Theophilus Paintsil"). A title that already names the site is used
 * as written, so the name never appears twice.
 */
export function getPageMetadata(options: {
  title: string;
  description: string;
  path: string;
  images?: OpenGraphImages;
}): Metadata {
  const namesSite = options.title.includes(SITE_NAME);
  return {
    title: namesSite ? { absolute: options.title } : options.title,
    description: options.description,
    alternates: { canonical: options.path },
    ...getPageSocialMetadata(options),
  };
}
