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

async function connectMongo(): Promise<typeof mongoose | null> {
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return null;
  }

  try {
    if (!global.__aboutContentConn) {
      global.__aboutContentConn = mongoose.connect(uri, {
        dbName: process.env.MONGODB_DB || undefined,
      });
    }
    return await global.__aboutContentConn;
  } catch (err) {
    global.__aboutContentConn = null;
    console.error("[getAboutContent] MongoDB connect failed:", err);
    return null;
  }
}

export async function getAboutContent(): Promise<AboutRecord> {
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
      return toPlainJson(base);
    }

    const remote = asRecord(doc);

    const merged: AboutRecord = {
      ...base,
      ...remote,
      hero: { ...asRecord(base.hero), ...asRecord(remote.hero) },
      overview: { ...asRecord(base.overview), ...asRecord(remote.overview) },
      values: { ...asRecord(base.values), ...asRecord(remote.values) },
      milestones: { ...asRecord(base.milestones), ...asRecord(remote.milestones) },
      culture: { ...asRecord(base.culture), ...asRecord(remote.culture) },
      cta: { ...asRecord(base.cta), ...asRecord(remote.cta) },
    };

    return toPlainJson(merged);
  } catch (err) {
    console.error("[getAboutContent] MongoDB query failed:", err);
    return toPlainJson(base);
  }
}