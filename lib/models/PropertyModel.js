import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  originalPrice: {
    type: Number,
    required: true,
  },
  discountedPrice: {
    type: Number,
    required: true,
  },
  discount: {
    type: Number,
    default: 0,
  },
  image: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: "Apartment",
  },
  bedrooms: {
    type: String,
    default: "",
  },
  bathrooms: {
    type: String,
    default: "",
  },
  areaSize: {
    type: String,
    default: "",
  },
  floor: {
    type: String,
    default: "",
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const PropertyModel =
  mongoose.models.Property ||
  mongoose.model("Property", propertySchema, "properties");

export default PropertyModel;
