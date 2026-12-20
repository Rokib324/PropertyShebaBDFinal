import fs from "fs";
import { mkdir, writeFile } from "fs/promises";
import { basename, join } from "path";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/config/db";

/**
 * Parse comma-separated strings or arrays into a trimmed string array.
 */
export function parseFeatures(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Parse an optional numeric form value, returning undefined when blank.
 */
export function parseOptionalNumber(value) {
  if (value === "" || value === null || value === undefined) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

/**
 * Save an uploaded File from FormData into uploads/ and return its API URL.
 */
export async function saveUploadedImage(file, prefix = "") {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    return null;
  }

  const timestamp = Date.now();
  const safeName = basename(file.name || "upload.jpg").replace(
    /[^a-zA-Z0-9._-]/g,
    "_"
  );
  const filename = prefix
    ? `${timestamp}_${prefix}_${safeName}`
    : `${timestamp}_${safeName}`;
  const uploadsDir = join(process.cwd(), "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(join(uploadsDir, filename), buffer);
  return `/api/uploads/${filename}`;
}

/**
 * Remove a local /api/uploads/ file if present on disk.
 */
export function deleteUploadedImage(imageUrl) {
  if (!imageUrl || typeof imageUrl !== "string") return;
  if (!imageUrl.startsWith("/api/uploads/")) return;

  const filename = basename(imageUrl.slice("/api/uploads/".length));
  if (!filename) return;
  fs.unlink(join(process.cwd(), "uploads", filename), () => {});
}

/**
 * Shared GET handler for listing items or fetching one item by ?id=.
 */
export async function handleItemGet(
  request,
  Model,
  { listKey, itemKey, label }
) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json(
          { success: false, message: `Invalid ${label} ID format` },
          { status: 400 }
        );
      }

      const item = await Model.findById(id);
      if (!item) {
        return NextResponse.json(
          { success: false, message: `${label} not found` },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        [itemKey]: item.toObject ? item.toObject() : item,
      });
    }

    const items = await Model.find().sort({ createdAt: -1 });
    return NextResponse.json({
      success: true,
      [listKey]: items.map((doc) => (doc.toObject ? doc.toObject() : doc)),
    });
  } catch (error) {
    console.error(`❌ Error fetching ${listKey}:`, error);
    if (error.name === "CastError") {
      return NextResponse.json(
        { success: false, message: `Invalid ${label} ID format` },
        { status: 400 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        message:
          process.env.NODE_ENV === "development"
            ? `Error fetching ${listKey}: ${error.message}`
            : `Error fetching ${listKey}. Please try again later.`,
      },
      { status: 500 }
    );
  }
}

/**
 * Shared DELETE handler for deleting a document by ?id= and cleaning up its image.
 */
export async function handleItemDelete(request, Model, label) {
  try {
    await connectDB();

    const id = request.nextUrl.searchParams.get("id");
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: `Invalid ${label} ID format` },
        { status: 400 }
      );
    }

    const item = await Model.findById(id);
    if (item?.image) {
      deleteUploadedImage(item.image);
    }

    await Model.findByIdAndDelete(id);
    return NextResponse.json({
      success: true,
      message: `${label} deleted successfully!`,
    });
  } catch (error) {
    console.error(`❌ Error deleting ${label}:`, error);
    return NextResponse.json(
      { success: false, message: `Error deleting ${label}` },
      { status: 500 }
    );
  }
}
