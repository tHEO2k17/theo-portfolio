import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL } from './site';

export const OG_IMAGE_PATH = '/opengraph-image';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  'Theophilus Paintsil — Software Engineer, Application Security, DevSecOps';

export const HOME_DESCRIPTION =
  'Theophilus Paintsil builds web, mobile and cloud software, understands the systems behind it, and focuses on making software delivery more secure. Software engineer, 8+ years, based in Accra.';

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
  if (title.endsWith(suffix) || title.startsWith(`${SITE_NAME} |`)) {
    return title;
  }
  return `${title}${suffix}`;
}

function getImageUrls(images: OpenGraphImages = DEFAULT_OG_IMAGE) {
  const list = Array.isArray(images) ? images : [images];

  return list.map((image) => {
    if (typeof image === 'string') return image;
    if (image instanceof URL) return image.toString();
    return image.url.toString();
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
      images: getImageUrls(images),
    },
  };
}

/** Title, description, canonical URL and social cards for a page. */
export function getPageMetadata(options: {
  title: string;
  description: string;
  path: string;
  images?: OpenGraphImages;
}): Metadata {
  return {
    title: options.title,
    description: options.description,
    alternates: { canonical: options.path },
    ...getPageSocialMetadata(options),
  };
}
