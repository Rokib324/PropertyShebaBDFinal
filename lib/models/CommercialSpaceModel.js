import mongoose from "mongoose";
import { parseFeatures, parseOptionalNumber } from "@/lib/utils/apiHelpers";

const commercialSpaceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    spaceType: {
      type: String,
      required: true,
      default: "Office Space",
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    areaSize: {
      type: String,
      required: true,
      trim: true,
    },
    floor: {
      type: String,
      default: "",
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    originalPrice: {
      type: Number,
      set: parseOptionalNumber,
    },
    pricePerSqft: {
      type: Number,
      set: parseOptionalNumber,
    },
    parking: {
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

const CommercialSpaceModel =
  mongoose.models.CommercialSpace ||
  mongoose.model(
    "CommercialSpace",
    commercialSpaceSchema,
    "commercialspaces"
  );

export default CommercialSpaceModel;
