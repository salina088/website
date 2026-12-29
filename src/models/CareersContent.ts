import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICareersContent extends Document {
  key: string;
  content: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CareersContentLean {
  key: string;
  content?: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

const CareersContentSchema = new Schema<ICareersContent>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      default: "default",
    },
    content: {
      type: Schema.Types.Mixed,
      required: true,
      default: {},
    },
  },
  {
    timestamps: true,
    minimize: false,
  }
);

const CareersContent: Model<ICareersContent> =
  (mongoose.models.CareersContent as Model<ICareersContent>) ||
  mongoose.model<ICareersContent>("CareersContent", CareersContentSchema);

export default CareersContent;