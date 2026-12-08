import mongoose from "mongoose";

const sanitarySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
    },
    brand: {
      type: String,
      required: true,
    },
    material: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    originalPrice: {
      type: Number,
      set: (value) =>
        value === "" || value === null || value === undefined
          ? undefined
          : Number(value),
    },
    description: {
      type: String,
      default: "",
    },
    features: {
      type: [String],
      default: [],
      set: (value) => {
        if (typeof value === "string") {
          return value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
        }
        return value;
      },
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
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

const SanitaryModel =
  mongoose.models.Sanitary ||
  mongoose.model("Sanitary", sanitarySchema, "sanitaries");

export default SanitaryModel;
