import { MongoClient, type Db } from "mongodb";
import {
  mergeHomeContent,
  type HomeHeroContent,
  type HomePageContent,
} from "@/lib/home-cms";
import {
  mergeWebsiteSettings,
  type WebsiteSettings,
} from "@/lib/settings-cms";

declare global {
  // eslint-disable-next-line no-var
  var __synthbitMongoClientPromise: Promise<MongoClient> | undefined;
}

export async function getCmsDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  if (!global.__synthbitMongoClientPromise) {
    const client = new MongoClient(uri);
    global.__synthbitMongoClientPromise = client.connect();
  }

  const client = await global.__synthbitMongoClientPromise;
  const dbName = process.env.MONGODB_DB || "synthbit";
  return client.db(dbName);
}

function getCmsCollectionName(): string {
  return process.env.CMS_COLLECTION || "sitecontents";
}

export async function readCmsPayload<T>(key: string): Promise<T | null> {
  try {
    const db = await getCmsDb();
    const doc = await db.collection(getCmsCollectionName()).findOne({ key });
    if (doc && doc.payload && typeof doc.payload === "object") {
      return doc.payload as T;
    }
    return null;
  } catch {
    return null;
  }
}

export async function writeCmsPayload<T>(
  key: string,
  payload: T
): Promise<void> {
  const db = await getCmsDb();
  await db.collection(getCmsCollectionName()).updateOne(
    { key },
    {
      $set: {
        key,
        payload,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );
}

export async function getHomeCmsContent(): Promise<HomePageContent> {
  const [pagePayload, legacyHeroPayload] = await Promise.all([
    readCmsPayload<Partial<HomePageContent>>("home-page"),
    readCmsPayload<Partial<HomeHeroContent>>("home-hero"),
  ]);

  const hasHero = Boolean(pagePayload?.hero || legacyHeroPayload);
  const mergedHero = {
    ...(legacyHeroPayload ?? {}),
    ...(pagePayload?.hero ?? {}),
  } as HomeHeroContent;

  const combined: Partial<HomePageContent> = {
    ...(pagePayload ?? {}),
    ...(hasHero ? { hero: mergedHero } : {}),
  };

  return mergeHomeContent(combined);
}

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  const payload = await readCmsPayload<Partial<WebsiteSettings>>(
    "website-settings"
  );
  return mergeWebsiteSettings(payload);
}