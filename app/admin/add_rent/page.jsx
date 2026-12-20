"use client";

import { assets } from "@/assests/assets";
import axios from "axios";
import Image from "next/image";
import React, { useState } from "react";
import { toast } from "react-toastify";

const INITIAL_STATE = {
  title: "",
  rentalType: "Family Apartment",
  location: "",
  monthlyRent: "",
  originalRent: "",
  advanceDeposit: "",
  areaSize: "",
  bedrooms: "",
  bathrooms: "",
  availableFrom: "",
  features: "",
  description: "",
  isAvailable: true,
};

export default function AddRentPage() {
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
      toast.error("Please select a rental property image.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, String(value));
      });
      formData.append("image", image);

      const response = await axios.post("/api/rent", formData);
      if (response.data.success) {
        toast.success(response.data.message);
        setData(INITIAL_STATE);
        setImage(null);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Error uploading rent listing");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-5 px-5 sm:pt-12 sm:pl-16 pb-12 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">Add New Rent Listing</h1>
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
              placeholder="e.g. 3 Bed Family Flat for Rent in Dhanmondi"
              onChange={onChangeHandler}
              value={data.title}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Rental Type *</label>
            <select
              name="rentalType"
              onChange={onChangeHandler}
              value={data.rentalType}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            >
              <option value="Family Apartment">Family Apartment</option>
              <option value="Studio">Studio</option>
              <option value="Bachelor">Bachelor</option>
              <option value="Sublet">Sublet</option>
              <option value="Office">Office</option>
              <option value="Commercial Space">Commercial Space</option>
              <option value="House">House</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Location *</label>
            <input
              type="text"
              name="location"
              placeholder="e.g. Dhanmondi, Dhaka"
              onChange={onChangeHandler}
              value={data.location}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Available From</label>
            <input
              type="text"
              name="availableFrom"
              placeholder="e.g. Immediate or January 2027"
              onChange={onChangeHandler}
              value={data.availableFrom}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Monthly Rent (৳) *
            </label>
            <input
              type="number"
              name="monthlyRent"
              placeholder="e.g. 35000"
              onChange={onChangeHandler}
              value={data.monthlyRent}
              className="w-full border border-gray-300 rounded-md p-2.5"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Original Rent (৳)
            </label>
            <input
              type="number"
              name="originalRent"
              placeholder="Optional"
              onChange={onChangeHandler}
              value={data.originalRent}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              Advance Deposit (৳)
            </label>
            <input
              type="number"
              name="advanceDeposit"
              placeholder="Optional"
              onChange={onChangeHandler}
              value={data.advanceDeposit}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Area Size</label>
            <input
              type="text"
              name="areaSize"
              placeholder="e.g. 1400 sq ft"
              onChange={onChangeHandler}
              value={data.areaSize}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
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
              placeholder="e.g. 2"
              onChange={onChangeHandler}
              value={data.bathrooms}
              className="w-full border border-gray-300 rounded-md p-2.5"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Features (comma separated)
          </label>
          <input
            type="text"
            name="features"
            placeholder="e.g. Gas, Lift, Parking, Security, Balcony"
            onChange={onChangeHandler}
            value={data.features}
            className="w-full border border-gray-300 rounded-md p-2.5"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            name="description"
            rows={4}
            placeholder="Describe the rental property..."
            onChange={onChangeHandler}
            value={data.description}
            className="w-full border border-gray-300 rounded-md p-2.5"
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
          {submitting ? "Uploading..." : "Upload Rent Listing"}
        </button>
      </form>
    </div>
  );
}
