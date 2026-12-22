import type { Model } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import SiteContent from "@/models/SiteContent";

export interface ContactCmsPayload {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  officeLabel: string;
  officeAddress: string;
  emailLabel: string;
  email: string;
  workingHoursLabel: string;
  workingHours: string;
  mapTitle: string;
  mapSubtitle: string;
  mapOpenUrl: string;
  mapEmbedUrl: string;
}

export const DEFAULT_CONTACT_PAYLOAD: ContactCmsPayload = {
  heroBadge: "CONTACT US",
  heroTitle: "Get in Touch With SynthBit",
  heroSubtitle:
    "Have a question about our services, partnerships, or support? Send us a message and our team will respond promptly.",
  officeLabel: "Our Office",
  officeAddress: "Butwal-06, Amarpath, Rupandehi, Nepal",
  emailLabel: "Email Us",
  email: "info@synthbitgroup.com",
  workingHoursLabel: "Working Hours",
  workingHours: "Sunday - Friday: 10:00 AM - 6:00 PM",
  mapTitle: "SynthBit Technologies Pvt. Ltd.",
  mapSubtitle: "6 Amarpath, Butwal, Lumbini Province",
  mapOpenUrl:
    "https://www.google.com/maps/search/?api=1&query=Butwal+Amarpath+Rupandehi+Nepal",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Amarpath,Butwal,Rupandehi,Nepal&output=embed",
};

const CONTACT_KEY = "contact-page";

type SiteContentDoc = {
  key: string;
  payload?: Partial<ContactCmsPayload>;
};

const SiteContentModel = SiteContent as unknown as Model<SiteContentDoc>;

export async function getContactContent(): Promise<ContactCmsPayload> {
  if (!process.env.MONGODB_URI) {
    return { ...DEFAULT_CONTACT_PAYLOAD };
  }

  await connectDB();

  const existing = await SiteContentModel.findOne({ key: CONTACT_KEY }).lean();

  if (!existing) {
    await SiteContentModel.create({
      key: CONTACT_KEY,
      payload: DEFAULT_CONTACT_PAYLOAD,
    });
    return { ...DEFAULT_CONTACT_PAYLOAD };
  }

  return {
    ...DEFAULT_CONTACT_PAYLOAD,
    ...(existing.payload ?? {}),
  };
}

export async function saveContactContent(
  payload: ContactCmsPayload
): Promise<ContactCmsPayload> {
  const merged: ContactCmsPayload = {
    ...DEFAULT_CONTACT_PAYLOAD,
    ...payload,
  };

  if (!process.env.MONGODB_URI) {
    return merged;
  }

  await connectDB();

  await SiteContentModel.updateOne(
    { key: CONTACT_KEY },
    { $set: { key: CONTACT_KEY, payload: merged } },
    { upsert: true }
  );

  return merged;
}