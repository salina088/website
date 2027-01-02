import { unstable_noStore as noStore } from "next/cache";
import mongoose from "mongoose";
import { aboutData } from "../data/about";

const COLLECTION = "abouts";
const FILTER = { key: "about-page" };

type AboutRecord = Record<string, unknown>;
type SectionRecord = Record<string, unknown>;

declare global {
  // eslint-disable-next-line no-var
  var __aboutContentConn: Promise<typeof mongoose> | null | undefined;
}

function asRecord(value: unknown): SectionRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as SectionRecord)
    : {};
}

function toPlainJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function mergeSection(baseVal: unknown, remoteVal: unknown): SectionRecord {
  const baseRec = asRecord(baseVal);
  const remoteRec = asRecord(remoteVal);
  const merged: SectionRecord = { ...baseRec };

  for (const [key, val] of Object.entries(remoteRec)) {
    if (val !== undefined && val !== null) {
      merged[key] = val;
    }
  }
  return merged;
}

async function connectMongo(): Promise<typeof mongoose | null> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.warn("[getAboutContent] MONGODB_URI is missing; using static aboutData.");
    return null;
  }

  try {
    if (!global.__aboutContentConn) {
      const dbName = process.env.MONGODB_DB?.trim();
      global.__aboutContentConn = mongoose.connect(
        uri,
        dbName ? { dbName } : undefined
      );
    }
    return await global.__aboutContentConn;
  } catch (err) {
    global.__aboutContentConn = null;
    console.error("[getAboutContent] MongoDB connect failed:", err);
    return null;
  }
}

export async function getAboutContent(): Promise<AboutRecord> {
  noStore();

  const base = asRecord(aboutData);
  const conn = await connectMongo();
  if (!conn) {
    return toPlainJson(base);
  }

  try {
    const db = mongoose.connection.db;
    if (!db) {
      return toPlainJson(base);
    }

    const doc = await db
      .collection(COLLECTION)
      .findOne(FILTER, { projection: { _id: 0, updatedAt: 0 } });

    if (!doc) {
      console.warn(
        `[getAboutContent] No document found in db="${db.databaseName}" collection="${COLLECTION}" filter=${JSON.stringify(FILTER)}.`
      );
      return toPlainJson(base);
    }

    const remote = asRecord(doc);

    const baseCta = asRecord(base.cta);
    const remoteCta = asRecord(remote.cta);
    const mergedCta: SectionRecord = {
      ...mergeSection(baseCta, remoteCta),
      primaryButton: mergeSection(baseCta.primaryButton, remoteCta.primaryButton),
      secondaryButton: mergeSection(baseCta.secondaryButton, remoteCta.secondaryButton),
    };

    const baseCulture = asRecord(base.culture);
    const remoteCulture = asRecord(remote.culture);
    const baseCultureImages = asRecord(baseCulture.images);
    const remoteCultureImages = asRecord(remoteCulture.images);

    const mergedCulture: SectionRecord = {
      ...mergeSection(baseCulture, remoteCulture),
      images: {
        tall: mergeSection(baseCultureImages.tall, remoteCultureImages.tall),
        topRight: mergeSection(baseCultureImages.topRight, remoteCultureImages.topRight),
        bottomRight: mergeSection(
          baseCultureImages.bottomRight,
          remoteCultureImages.bottomRight
        ),
      },
    };

    const merged: AboutRecord = {
      ...base,
      ...remote,
      hero: mergeSection(base.hero, remote.hero),
      overview: mergeSection(base.overview, remote.overview),
      goalsSection: mergeSection(base.goalsSection, remote.goalsSection),
      values: mergeSection(base.values, remote.values),
      milestones: mergeSection(base.milestones, remote.milestones),
      culture: mergedCulture,
      cta: mergedCta,
    };

    return toPlainJson(merged);
  } catch (err) {
    console.error("[getAboutContent] MongoDB query failed:", err);
    return toPlainJson(base);
  }
}