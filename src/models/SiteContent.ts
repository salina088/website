import mongoose, { Schema, Model, models } from "mongoose";

export interface SiteContentDocument {
  key: string;
  payload: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

const SiteContentSchema = new Schema<SiteContentDocument>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    payload: { type: Schema.Types.Mixed, required: true, default: {} },
  },
  { timestamps: true }
);

const SiteContent: Model<SiteContentDocument> =
  (models.SiteContent as Model<SiteContentDocument> | undefined) ||
  mongoose.model<SiteContentDocument>("SiteContent", SiteContentSchema);

export default SiteContent;