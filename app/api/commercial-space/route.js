import { NextResponse, connection } from "next/server";
import connectDB from "@/lib/config/db";
import CommercialSpaceModel from "@/lib/models/CommercialSpaceModel";
import {
  handleItemDelete,
  handleItemGet,
  parseFeatures,
  parseOptionalNumber,
  saveUploadedImage,
} from "@/lib/utils/apiHelpers";

export async function GET(request) {
  await connection();
  return handleItemGet(request, CommercialSpaceModel, {
    listKey: "commercialSpaces",
    itemKey: "commercialSpace",
    label: "Commercial Space",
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
        { success: false, message: "Commercial space image is required" },
        { status: 400 }
      );
    }

    const spaceData = {
      title: String(formData.get("title") || "").trim(),
      spaceType: String(formData.get("spaceType") || "Office Space").trim(),
      location: String(formData.get("location") || "").trim(),
      areaSize: String(formData.get("areaSize") || "").trim(),
      floor: String(formData.get("floor") || "").trim(),
      price: Number(formData.get("price")),
      originalPrice: parseOptionalNumber(formData.get("originalPrice")),
      pricePerSqft: parseOptionalNumber(formData.get("pricePerSqft")),
      parking: String(formData.get("parking") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      features: parseFeatures(formData.get("features")),
      isAvailable: formData.get("isAvailable") !== "false",
      image: imgUrl,
    };

    await CommercialSpaceModel.create(spaceData);
    return NextResponse.json({
      success: true,
      message: "Commercial space uploaded successfully!",
    });
  } catch (error) {
    console.error("Error creating commercial space:", error);
    return NextResponse.json(
      { success: false, message: "Error uploading commercial space" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  return handleItemDelete(request, CommercialSpaceModel, "Commercial Space");
}
