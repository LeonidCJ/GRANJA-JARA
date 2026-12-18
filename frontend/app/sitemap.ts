import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/data/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/catalogo`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${siteUrl}/nosotros`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/contacto`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
  ];
}
