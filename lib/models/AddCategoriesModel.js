import mongoose from "mongoose";

const parseDateInput = (value) => {
  if (typeof value === "string" && /^\d+$/.test(value)) {
    return new Date(Number(value));
  }
  return value;
};

const addCategorySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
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

const AddCategoryModel =
  mongoose.models.AddCategory ||
  mongoose.model("AddCategory", addCategorySchema, "addcategories");

export default AddCategoryModel;
