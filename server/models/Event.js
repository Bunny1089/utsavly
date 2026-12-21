import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["wedding", "birthday", "community"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    guest_count: {
      type: Number,
      required: true,
      min: 1,
      default: 100,
    },
    total_budget: {
      type: Number,
      required: true,
      min: 0,
      default: 500000,
    },
    theme: {
      type: String,
      trim: true,
      default: undefined,
    },
    culture: {
      type: String,
      trim: true,
      default: undefined,
    },
    priorities: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Event = mongoose.model("Event", eventSchema);
