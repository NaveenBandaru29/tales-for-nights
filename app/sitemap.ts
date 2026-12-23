import type { Model } from 'mongoose';
import { MetadataRoute } from 'next';
import connectToDatabase from './lib/mongodb';
import { publicListFilter } from './lib/visibility';
import { SITE_URL } from './lib/seo';
import Charm, { type ICharm } from './models/Charm';
import Raw, { type IRaw } from './models/Raw';
import Tale, { type ITale } from './models/Tale';

// Made again at most once an hour.
export const revalidate = 3600;

/** When a public piece of this kind last changed. */
async function lastChange(model: Model<ITale> | Model<IRaw> | Model<ICharm>) {
  const [piece] = await (model as Model<ITale>)
    .find({ ...publicListFilter(null), deletedAt: null })
    .select('updatedAt')
    .sort({ updatedAt: -1 })
    .limit(1)
    .lean();
  return piece?.updatedAt;
}

/** The newest public tales. Without a database the sitemap lists only the pages. */
async function readPieces() {
  try {
    await connectToDatabase();
    const [tales, tale, raw, charm] = await Promise.all([
      Tale.find({ ...publicListFilter(null), deletedAt: null })
        .select('updatedAt createdAt')
        .sort({ createdAt: -1 })
        .limit(1000)
        .lean(),
      lastChange(Tale),
      lastChange(Raw),
      lastChange(Charm),
    ]);
    return { tales, changed: { tale, raw, charm } };
  } catch (error) {
    console.warn('Error reading pieces for the sitemap:', error);
    return { tales: [], changed: {} as { tale?: Date; raw?: Date; charm?: Date } };
  }
}

// `lastModified` is only there when it is known. Google stops trusting dates that
// are always "now".
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { tales, changed } = await readPieces();

  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${SITE_URL}/tales`, lastModified: changed.tale, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/charm`, lastModified: changed.charm, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/raw`, lastModified: changed.raw, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/submit`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.6 },
    ...tales.map((tale) => ({
      url: `${SITE_URL}/tales/${tale._id}`,
      lastModified: tale.updatedAt || tale.createdAt,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
