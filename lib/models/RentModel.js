import mongoose from "mongoose";
import { parseFeatures, parseOptionalNumber } from "@/lib/utils/apiHelpers";

const rentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    rentalType: {
      type: String,
      required: true,
      default: "Family Apartment",
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    monthlyRent: {
      type: Number,
      required: true,
    },
    originalRent: {
      type: Number,
      set: parseOptionalNumber,
    },
    advanceDeposit: {
      type: Number,
      set: parseOptionalNumber,
    },
    areaSize: {
      type: String,
      default: "",
      trim: true,
    },
    bedrooms: {
      type: String,
      default: "",
      trim: true,
    },
    bathrooms: {
      type: String,
      default: "",
      trim: true,
    },
    availableFrom: {
      type: String,
      default: "",
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    features: {
      type: [String],
      default: [],
      set: parseFeatures,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const RentModel =
  mongoose.models.Rent || mongoose.model("Rent", rentSchema, "rents");

export default RentModel;
