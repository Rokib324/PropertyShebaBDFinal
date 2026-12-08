import mongoose from "mongoose";

const landSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    land_type: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    district: {
      type: String,
      default: "",
    },
    country: {
      type: String,
      default: "Bangladesh",
    },
    area_size: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    price_per_unit: {
      type: Number,
      default: null,
    },
    ownership_type: {
      type: String,
      required: true,
    },
    utilities_available: {
      type: Boolean,
      default: false,
    },
    images: {
      type: [String],
      default: [],
    },
    is_featured: {
      type: Boolean,
      default: false,
    },
    is_available: {
      type: Boolean,
      default: true,
    },
    contact_info: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
    },
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
  }
);

const LandModel =
  mongoose.models.Land || mongoose.model("Land", landSchema, "lands");

export default LandModel;
