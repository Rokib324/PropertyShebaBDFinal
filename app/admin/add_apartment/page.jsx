"use client";

import { assets } from "@/assests/assets";
import axios from "axios";
import Image from "next/image";
import React, { useState } from "react";
import { toast } from "react-toastify";

const INITIAL_STATE = {
  title: "",
  description: "",
  location: "",
  type: "Apartment",
  bedrooms: "",
  bathrooms: "",
  areaSize: "",
  floor: "",
  originalPrice: "",
  discountedPrice: "",
  discount: "",
  isAvailable: true,
};

export default function AddApartmentPage() {
  const [image, setImage] = useState(null);
  const [data, setData] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);

  const onChangeHandler = (event) => {
    const { name, type, checked, value } = event.target;
    setData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!image) {
      toast.error("Please select an apartment image.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
      formData.append("image", image);

      const response = await axios.post("/api/apartment", formData);
      if (response.data.success) {
        toast.success(response.data.message);
        setData(INITIAL_STATE);
        setImage(null);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error uploading apartment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-5 px-5 sm:pt-12 sm:pl-16 pb-12 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Add New Apartment</h1>
      <form onSubmit={onSubmitHandler} className="space-y-5">
        <div>
          <p className="text-base font-medium">Upload Thumbnail *</p>
          <label htmlFor="image">
            <Image
              src={!image ? assets.upload_area : URL.createObjectURL(image)}
              alt="upload"
              width={140}
              height={140}
              className="cursor-pointer mt-3 rounded-md object-cover"
            />
          </label>
          <input
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            type="file"
            id="image"
            name="image"
            accept="image/*"
            className="hidden"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title *</label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Modern 3 BHK Flat in Banani"
              onChange={onChangeHandler}
              value={data.title}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Apartment Type *</label>
            <select
              name="type"
              onChange={onChangeHandler}
              value={data.type}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            >
              <option value="Apartment">Apartment</option>
              <option value="Studio">Studio</option>
              <option value="2 BHK">2 BHK</option>
              <option value="3 BHK">3 BHK</option>
              <option value="4 BHK">4 BHK</option>
              <option value="Duplex">Duplex</option>
              <option value="Penthouse">Penthouse</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Location *</label>
            <input
              type="text"
              name="location"
              placeholder="e.g. Banani, Dhaka"
              onChange={onChangeHandler}
              value={data.location}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Area Size</label>
            <input
              type="text"
              name="areaSize"
              placeholder="e.g. 1650 sq ft"
              onChange={onChangeHandler}
              value={data.areaSize}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Bedrooms</label>
            <input
              type="text"
              name="bedrooms"
              placeholder="e.g. 3"
              onChange={onChangeHandler}
              value={data.bedrooms}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Bathrooms</label>
            <input
              type="text"
              name="bathrooms"
              placeholder="e.g. 3"
              onChange={onChangeHandler}
              value={data.bathrooms}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Floor</label>
            <input
              type="text"
              name="floor"
              placeholder="e.g. 6th Floor"
              onChange={onChangeHandler}
              value={data.floor}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Original Price (৳) *</label>
            <input
              type="number"
              name="originalPrice"
              placeholder="e.g. 12000000"
              onChange={onChangeHandler}
              value={data.originalPrice}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Discounted Price (৳) *</label>
            <input
              type="number"
              name="discountedPrice"
              placeholder="e.g. 10800000"
              onChange={onChangeHandler}
              value={data.discountedPrice}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Discount (%)</label>
            <input
              type="number"
              name="discount"
              placeholder="Auto if empty"
              onChange={onChangeHandler}
              value={data.discount}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <textarea
            name="description"
            rows={4}
            placeholder="Describe the apartment features, parking, lift, etc."
            onChange={onChangeHandler}
            value={data.description}
            className="w-full border border-gray-300 rounded-md p-2.5"
            required
          />
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isAvailable"
            checked={data.isAvailable}
            onChange={onChangeHandler}
          />
          <span className="text-sm font-medium">Available</span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-md font-semibold disabled:opacity-50"
        >
          {submitting ? "Uploading..." : "Upload Apartment"}
        </button>
      </form>
    </div>
  );
}
