import mongoose from "mongoose";

const parseDateInput = (value) => {
  if (typeof value === "string" && /^\d+$/.test(value)) {
    return new Date(Number(value));
  }
  return value;
};

const sliderSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    default: Date.now,
    set: parseDateInput,
  },
});

const SliderModel =
  mongoose.models.Slider || mongoose.model("Slider", sliderSchema, "sliders");

export default SliderModel;
