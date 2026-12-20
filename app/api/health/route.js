import { NextResponse, connection } from "next/server";
import connectDB, { classifyMongoError, normalizeMongoUri } from "@/lib/config/db";
import AdminModel from "@/lib/models/AdminModel";
import AddCategoryModel from "@/lib/models/AddCategoriesModel";
import InterirorModel from "@/lib/models/InterirorModel";
import LandModel from "@/lib/models/LandModel";
import CommercialSpaceModel from "@/lib/models/CommercialSpaceModel";
import PropertyModel from "@/lib/models/PropertyModel";
import RentModel from "@/lib/models/RentModel";
import SliderModel from "@/lib/models/SliderModel";

/**
 * GET /api/health
 * Safe runtime diagnostic endpoint for verifying hosting env vars & MongoDB connectivity.
 * Never exposes secrets or connection credentials.
 */
export async function GET(request) {
  await connection();
  const cleanUri = normalizeMongoUri(process.env.MONGODB_URI);
  const nextAuthUrl = (process.env.NEXTAUTH_URL || "").trim();
  const requestOrigin = request.headers.get("host") || null;

  const envCheck = {
    nodeEnv: process.env.NODE_ENV || null,
    nodeVersion: process.version,
    hasMongoUri: Boolean(cleanUri),
    mongoUriScheme: cleanUri.startsWith("mongodb+srv://")
      ? "mongodb+srv"
      : cleanUri.startsWith("mongodb://")
        ? "mongodb"
        : cleanUri
          ? "invalid"
          : "missing",
    hasNextAuthSecret: Boolean((process.env.NEXTAUTH_SECRET || "").trim()),
    nextAuthUrl: nextAuthUrl || null,
    nextAuthUrlMatchesLocalhost: nextAuthUrl.includes("localhost"),
    requestHost: requestOrigin,
    hasGoogleClientId: Boolean((process.env.GOOGLE_CLIENT_ID || "").trim()),
    hasGoogleClientSecret: Boolean((process.env.GOOGLE_CLIENT_SECRET || "").trim()),
    superAdminEmailConfigured: Boolean((process.env.SUPER_ADMIN_EMAIL || "").trim()),
  };

  try {
    const conn = await connectDB();
    const [
      sliders,
      categories,
      lands,
      apartments,
      interiors,
      commercialSpaces,
      rents,
      admins,
    ] = await Promise.all([
      SliderModel.countDocuments(),
      AddCategoryModel.countDocuments(),
      LandModel.countDocuments(),
      PropertyModel.countDocuments(),
      InterirorModel.countDocuments(),
      CommercialSpaceModel.countDocuments(),
      RentModel.countDocuments(),
      AdminModel.countDocuments(),
    ]);

    const warnings = [];
    if (envCheck.nextAuthUrlMatchesLocalhost && requestOrigin && !requestOrigin.includes("localhost")) {
      warnings.push(
        `NEXTAUTH_URL is still set to '${nextAuthUrl}' while site is running on '${requestOrigin}'. Update NEXTAUTH_URL to 'https://${requestOrigin}' so Google login & sessions work.`
      );
    }

    return NextResponse.json({
      ok: true,
      env: envCheck,
      database: {
        connected: true,
        name: conn.connection.name,
        counts: {
          sliders,
          categories,
          lands,
          apartments,
          interiors,
          commercialSpaces,
          rents,
          admins,
        },
      },
      warnings,
    });
  } catch (error) {
    const classified = classifyMongoError(error);
    return NextResponse.json(
      {
        ok: false,
        env: envCheck,
        database: {
          connected: false,
          code: classified.code,
          error: classified.message,
          hint: classified.hint,
        },
      },
      { status: 500 }
    );
  }
}
