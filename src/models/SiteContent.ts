import mongoose, { Schema, models } from "mongoose";

const SiteContentSchema = new Schema(
  {
    key: { type: String, required: true, unique: true }, // e.g. "home-hero", "settings"
    payload: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export default models.SiteContent || mongoose.model("SiteContent", SiteContentSchema);