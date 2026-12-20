import { NextResponse, connection } from "next/server";
import connectDB from "@/lib/config/db";
import PropertyModel from "@/lib/models/PropertyModel";
import {
  handleItemDelete,
  handleItemGet,
  saveUploadedImage,
} from "@/lib/utils/apiHelpers";

export async function GET(request) {
  await connection();
  return handleItemGet(request, PropertyModel, {
    listKey: "apartments",
    itemKey: "apartment",
    label: "Apartment",
  });
}

export async function POST(request) {
  try {
    await connectDB();

    const formData = await request.formData();
    const image = formData.get("image");
    const imgUrl = await saveUploadedImage(image);

    if (!imgUrl) {
      return NextResponse.json(
        { success: false, message: "Apartment image is required" },
        { status: 400 }
      );
    }

    const originalPrice = Number(formData.get("originalPrice"));
    const discountedPrice = Number(formData.get("discountedPrice"));
    const explicitDiscount = formData.get("discount");
    const computedDiscount =
      originalPrice > 0 && discountedPrice < originalPrice
        ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
        : 0;

    const apartmentData = {
      title: String(formData.get("title") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      location: String(formData.get("location") || "").trim(),
      originalPrice,
      discountedPrice,
      discount:
        explicitDiscount !== null && explicitDiscount !== ""
          ? Number(explicitDiscount)
          : computedDiscount,
      image: imgUrl,
      type: String(formData.get("type") || "Apartment").trim(),
      bedrooms: String(formData.get("bedrooms") || "").trim(),
      bathrooms: String(formData.get("bathrooms") || "").trim(),
      areaSize: String(formData.get("areaSize") || "").trim(),
      floor: String(formData.get("floor") || "").trim(),
      isAvailable: formData.get("isAvailable") !== "false",
      createdAt: new Date(),
    };

    await PropertyModel.create(apartmentData);
    return NextResponse.json({
      success: true,
      message: "Apartment uploaded successfully!",
    });
  } catch (error) {
    console.error("Error creating apartment:", error);
    return NextResponse.json(
      { success: false, message: "Error uploading apartment" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  return handleItemDelete(request, PropertyModel, "Apartment");
}
