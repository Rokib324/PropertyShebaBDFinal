import connectDB from "@/lib/config/db";
import CommercialSpaceModel from "@/lib/models/CommercialSpaceModel";
import RentModel from "@/lib/models/RentModel";
import PropertyModel from "@/lib/models/PropertyModel";
import { NextResponse, connection } from "next/server";

const calculateDiscount = (originalPrice, discountedPrice) => {
  if (!originalPrice || !discountedPrice || originalPrice <= discountedPrice) {
    return 0;
  }
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};

export async function GET() {
  await connection();
  try {
    await connectDB();

    const allDiscountedItems = [];

    // Apartment offers
    try {
      const apartments = await PropertyModel.find();
      apartments.forEach((item) => {
        if (item.discount > 0 && item.originalPrice > item.discountedPrice) {
          allDiscountedItems.push({
            _id: item._id,
            name: item.title || "Apartment",
            image: item.image || "/logo.png",
            originalPrice: item.originalPrice,
            discountedPrice: item.discountedPrice,
            discount: item.discount,
            categoryName: "Apartment",
            categoryType: item.type || "Apartment",
            source: "apartment",
            link: `/apartment/${item._id}`,
          });
        }
      });
    } catch (error) {
      console.error("Error fetching apartments:", error);
    }

    // Commercial Space offers
    try {
      const spaces = await CommercialSpaceModel.find({
        isAvailable: { $ne: false },
      });
      spaces.forEach((item) => {
        if (item.originalPrice && item.originalPrice > item.price) {
          const discount = calculateDiscount(item.originalPrice, item.price);
          if (discount > 0) {
            allDiscountedItems.push({
              _id: item._id,
              name: item.title || "Commercial Space",
              image: item.image || "/logo.png",
              originalPrice: item.originalPrice,
              discountedPrice: item.price,
              discount,
              categoryName: "Commercial Space",
              categoryType: item.spaceType || "commercial-space",
              source: "commercial-space",
              link: `/commercial-space/${item._id}`,
            });
          }
        }
      });
    } catch (error) {
      console.error("Error fetching commercial spaces:", error);
    }

    // Rent offers
    try {
      const rents = await RentModel.find({ isAvailable: { $ne: false } });
      rents.forEach((item) => {
        if (item.originalRent && item.originalRent > item.monthlyRent) {
          const discount = calculateDiscount(item.originalRent, item.monthlyRent);
          if (discount > 0) {
            allDiscountedItems.push({
              _id: item._id,
              name: item.title || "Rent Property",
              image: item.image || "/logo.png",
              originalPrice: item.originalRent,
              discountedPrice: item.monthlyRent,
              discount,
              categoryName: "Rent",
              categoryType: item.rentalType || "rent",
              source: "rent",
              link: `/rent/${item._id}`,
            });
          }
        }
      });
    } catch (error) {
      console.error("Error fetching rent listings:", error);
    }

    const sortedItems = allDiscountedItems.sort(
      (a, b) => b.discount - a.discount
    );

    return NextResponse.json({
      success: true,
      featuredItem: sortedItems.length > 0 ? sortedItems[0] : null,
      items: sortedItems.slice(1),
      total: sortedItems.length,
    });
  } catch (error) {
    console.error("Error fetching special offers:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Error fetching special offers",
        error: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
