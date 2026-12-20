import connectDB from "@/lib/config/db";
import InterirorModel from "@/lib/models/InterirorModel";
import LandModel from "@/lib/models/LandModel";
import CommercialSpaceModel from "@/lib/models/CommercialSpaceModel";
import RentModel from "@/lib/models/RentModel";
import PropertyModel from "@/lib/models/PropertyModel";
import { NextResponse, connection } from "next/server";

export async function GET() {
  await connection();
  try {
    await connectDB();

    const allItems = [];

    // 1. Land items
    try {
      const allLands = await LandModel.find();
      allLands
        .filter((item) => item.is_available !== false)
        .forEach((item) => {
          allItems.push({
            _id: item._id,
            name: item.title || "Land Property",
            image: item.images?.length > 0 ? item.images[0] : "/logo.png",
            categoryName: "Land",
            categoryType: item.land_type || "land",
            source: "land",
          });
        });
    } catch (error) {
      console.error("Error fetching lands:", error);
    }

    // 2. Apartment items
    try {
      const apartments = await PropertyModel.find();
      apartments.forEach((item) => {
        allItems.push({
          _id: item._id,
          name: item.title || "Apartment",
          image: item.image || "/logo.png",
          categoryName: "Apartment",
          categoryType: item.type || "Apartment",
          source: "apartment",
        });
      });
    } catch (error) {
      console.error("Error fetching apartments:", error);
    }

    // 3. Interior items
    try {
      const allInteriors = await InterirorModel.find();
      allInteriors
        .filter((item) => item.isAvailable !== false)
        .forEach((item) => {
          allItems.push({
            _id: item._id,
            name: item.title || "Interior Item",
            image: item.image || "/logo.png",
            categoryName: "Interior",
            categoryType: item.category || "interior",
            source: "interior",
          });
        });
    } catch (error) {
      console.error("Error fetching interiors:", error);
    }

    // 4. Commercial Space items
    try {
      const allSpaces = await CommercialSpaceModel.find();
      allSpaces
        .filter((item) => item.isAvailable !== false)
        .forEach((item) => {
          allItems.push({
            _id: item._id,
            name: item.title || "Commercial Space",
            image: item.image || "/logo.png",
            categoryName: "Commercial Space",
            categoryType: item.spaceType || "commercial-space",
            source: "commercial-space",
          });
        });
    } catch (error) {
      console.error("Error fetching commercial spaces:", error);
    }

    // 5. Rent items
    try {
      const allRents = await RentModel.find();
      allRents
        .filter((item) => item.isAvailable !== false)
        .forEach((item) => {
          allItems.push({
            _id: item._id,
            name: item.title || "Rent Property",
            image: item.image || "/logo.png",
            categoryName: "Rent",
            categoryType: item.rentalType || "rent",
            source: "rent",
          });
        });
    } catch (error) {
      console.error("Error fetching rent listings:", error);
    }

    const uniqueItems = [];
    const seenIds = new Set();
    allItems.forEach((item) => {
      const idString = item._id.toString();
      if (!seenIds.has(idString)) {
        seenIds.add(idString);
        uniqueItems.push(item);
      }
    });

    const shuffledItems = uniqueItems.sort(() => Math.random() - 0.5);

    return NextResponse.json({
      success: true,
      categories: shuffledItems,
      total: shuffledItems.length,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Error fetching categories",
        error: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
