import { NextResponse, connection } from "next/server";
import connectDB from "@/lib/config/db";
import RentModel from "@/lib/models/RentModel";
import {
  handleItemDelete,
  handleItemGet,
  parseFeatures,
  parseOptionalNumber,
  saveUploadedImage,
} from "@/lib/utils/apiHelpers";

export async function GET(request) {
  await connection();
  return handleItemGet(request, RentModel, {
    listKey: "rents",
    itemKey: "rent",
    label: "Rent listing",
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
        { success: false, message: "Rental image is required" },
        { status: 400 }
      );
    }

    const rentData = {
      title: String(formData.get("title") || "").trim(),
      rentalType: String(formData.get("rentalType") || "Family Apartment").trim(),
      location: String(formData.get("location") || "").trim(),
      monthlyRent: Number(formData.get("monthlyRent")),
      originalRent: parseOptionalNumber(formData.get("originalRent")),
      advanceDeposit: parseOptionalNumber(formData.get("advanceDeposit")),
      areaSize: String(formData.get("areaSize") || "").trim(),
      bedrooms: String(formData.get("bedrooms") || "").trim(),
      bathrooms: String(formData.get("bathrooms") || "").trim(),
      availableFrom: String(formData.get("availableFrom") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      features: parseFeatures(formData.get("features")),
      isAvailable: formData.get("isAvailable") !== "false",
      image: imgUrl,
    };

    await RentModel.create(rentData);
    return NextResponse.json({
      success: true,
      message: "Rent listing uploaded successfully!",
    });
  } catch (error) {
    console.error("Error creating rent listing:", error);
    return NextResponse.json(
      { success: false, message: "Error uploading rent listing" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  return handleItemDelete(request, RentModel, "Rent listing");
}
