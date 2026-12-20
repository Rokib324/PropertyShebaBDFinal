import connectDB from "@/lib/config/db";
import InterirorModel from "@/lib/models/InterirorModel";
import LandModel from "@/lib/models/LandModel";
import CommercialSpaceModel from "@/lib/models/CommercialSpaceModel";
import RentModel from "@/lib/models/RentModel";
import PropertyModel from "@/lib/models/PropertyModel";
import { NextResponse, connection } from "next/server";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  await connection();
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") || "";

    if (!query || query.trim().length < 2) {
      return NextResponse.json({
        success: true,
        results: [],
        total: 0,
        message: "Please enter at least 2 characters to search",
      });
    }

    const searchPattern = escapeRegex(query.trim());
    const allResults = [];

    // 1. Search Land items
    try {
      const lands = await LandModel.find({
        $or: [
          { title: { $regex: searchPattern, $options: "i" } },
          { address: { $regex: searchPattern, $options: "i" } },
          { city: { $regex: searchPattern, $options: "i" } },
          { district: { $regex: searchPattern, $options: "i" } },
          { land_type: { $regex: searchPattern, $options: "i" } },
          { description: { $regex: searchPattern, $options: "i" } },
        ],
        is_available: { $ne: false },
      }).limit(10);

      lands.forEach((item) => {
        allResults.push({
          _id: item._id,
          name: item.title || "Land Property",
          image: item.images?.length > 0 ? item.images[0] : "/logo.png",
          categoryName: "Land",
          categoryType: item.land_type || "land",
          source: "land",
          link: `/land/${item._id}`,
          price: item.price || null,
        });
      });
    } catch (error) {
      console.error("Error searching lands:", error);
    }

    // 2. Search Apartment items
    try {
      const apartments = await PropertyModel.find({
        $or: [
          { title: { $regex: searchPattern, $options: "i" } },
          { type: { $regex: searchPattern, $options: "i" } },
          { location: { $regex: searchPattern, $options: "i" } },
          { description: { $regex: searchPattern, $options: "i" } },
        ],
      }).limit(10);

      apartments.forEach((item) => {
        allResults.push({
          _id: item._id,
          name: item.title || "Apartment",
          image: item.image || "/logo.png",
          categoryName: "Apartment",
          categoryType: item.type || "Apartment",
          source: "apartment",
          link: `/apartment/${item._id}`,
          price: item.discountedPrice || item.originalPrice || null,
        });
      });
    } catch (error) {
      console.error("Error searching apartments:", error);
    }

    // 3. Search Interior items
    try {
      const interiors = await InterirorModel.find({
        $or: [
          { title: { $regex: searchPattern, $options: "i" } },
          { description: { $regex: searchPattern, $options: "i" } },
          { category: { $regex: searchPattern, $options: "i" } },
        ],
        isAvailable: { $ne: false },
      }).limit(10);

      interiors.forEach((item) => {
        allResults.push({
          _id: item._id,
          name: item.title || "Interior Item",
          image: item.image || "/logo.png",
          categoryName: "Interior",
          categoryType: item.category || "interior",
          source: "interior",
          link: `/interior/${item._id}`,
          price: item.price || null,
        });
      });
    } catch (error) {
      console.error("Error searching interiors:", error);
    }

    // 4. Search Commercial Space items
    try {
      const spaces = await CommercialSpaceModel.find({
        $or: [
          { title: { $regex: searchPattern, $options: "i" } },
          { spaceType: { $regex: searchPattern, $options: "i" } },
          { location: { $regex: searchPattern, $options: "i" } },
          { description: { $regex: searchPattern, $options: "i" } },
        ],
        isAvailable: { $ne: false },
      }).limit(10);

      spaces.forEach((item) => {
        allResults.push({
          _id: item._id,
          name: item.title || "Commercial Space",
          image: item.image || "/logo.png",
          categoryName: "Commercial Space",
          categoryType: item.spaceType || "commercial-space",
          source: "commercial-space",
          link: `/commercial-space/${item._id}`,
          price: item.price || null,
        });
      });
    } catch (error) {
      console.error("Error searching commercial spaces:", error);
    }

    // 5. Search Rent items
    try {
      const rents = await RentModel.find({
        $or: [
          { title: { $regex: searchPattern, $options: "i" } },
          { rentalType: { $regex: searchPattern, $options: "i" } },
          { location: { $regex: searchPattern, $options: "i" } },
          { description: { $regex: searchPattern, $options: "i" } },
        ],
        isAvailable: { $ne: false },
      }).limit(10);

      rents.forEach((item) => {
        allResults.push({
          _id: item._id,
          name: item.title || "Rent Property",
          image: item.image || "/logo.png",
          categoryName: "Rent",
          categoryType: item.rentalType || "rent",
          source: "rent",
          link: `/rent/${item._id}`,
          price: item.monthlyRent || null,
        });
      });
    } catch (error) {
      console.error("Error searching rent listings:", error);
    }

    const uniqueResults = [];
    const seenIds = new Set();
    allResults.forEach((item) => {
      const idString = item._id.toString();
      if (!seenIds.has(idString)) {
        seenIds.add(idString);
        uniqueResults.push(item);
      }
    });

    const limitedResults = uniqueResults.slice(0, 20);
    return NextResponse.json({
      success: true,
      results: limitedResults,
      total: limitedResults.length,
      query,
    });
  } catch (error) {
    console.error("Error searching:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Error performing search",
        results: [],
        total: 0,
      },
      { status: 500 }
    );
  }
}
