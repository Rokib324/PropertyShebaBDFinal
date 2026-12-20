"use client";

import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Image from "next/image";
import { toast } from "react-toastify";
import { normalizeImageUrl } from "@/lib/utils/imageUtils";

const LIST_CONFIGS = {
  apartment: {
    heading: "Apartment List",
    apiEndpoint: "/api/apartment",
    listKey: "apartments",
    emptyText: "No apartments found",
    columns: ["Title", "Type", "Location", "Area", "Original", "Price", "Status", "Date"],
    renderCells: (item) => [
      item.type || "Apartment",
      item.location || "N/A",
      item.areaSize || "N/A",
      item.originalPrice ? `৳${Number(item.originalPrice).toLocaleString()}` : "N/A",
      item.discountedPrice ? `৳${Number(item.discountedPrice).toLocaleString()}` : "N/A",
      item.isAvailable !== false ? "Available" : "Booked",
      item.createdAt ? new Date(item.createdAt).toDateString() : "N/A",
    ],
  },
  "commercial-space": {
    heading: "Commercial Space List",
    apiEndpoint: "/api/commercial-space",
    listKey: "commercialSpaces",
    emptyText: "No commercial spaces found",
    columns: ["Title", "Type", "Location", "Area", "Floor", "Price", "Status", "Date"],
    renderCells: (item) => [
      item.spaceType || "Office Space",
      item.location || "N/A",
      item.areaSize || "N/A",
      item.floor || "N/A",
      item.price ? `৳${Number(item.price).toLocaleString()}` : "N/A",
      item.isAvailable !== false ? "Available" : "Booked",
      item.createdAt ? new Date(item.createdAt).toDateString() : "N/A",
    ],
  },
  rent: {
    heading: "Rent List",
    apiEndpoint: "/api/rent",
    listKey: "rents",
    emptyText: "No rent listings found",
    columns: [
      "Title",
      "Rental Type",
      "Location",
      "Area",
      "Monthly Rent",
      "Deposit",
      "Status",
      "Date",
    ],
    renderCells: (item) => [
      item.rentalType || "Family Apartment",
      item.location || "N/A",
      item.areaSize || "N/A",
      item.monthlyRent ? `৳${Number(item.monthlyRent).toLocaleString()}/mo` : "N/A",
      item.advanceDeposit ? `৳${Number(item.advanceDeposit).toLocaleString()}` : "N/A",
      item.isAvailable !== false ? "Available" : "Rented",
      item.createdAt ? new Date(item.createdAt).toDateString() : "N/A",
    ],
  },
};

export default function ListingAdminList({ kind }) {
  const config = LIST_CONFIGS[kind];
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshItems = useCallback(async () => {
    try {
      const response = await axios.get(config.apiEndpoint);
      if (response.data.success) {
        setItems(response.data[config.listKey] || []);
      } else {
        toast.error(response.data.message || "Failed to load items");
      }
    } catch {
      toast.error("Failed to load items");
    } finally {
      setLoading(false);
    }
  }, [config.apiEndpoint, config.listKey]);

  const deleteItem = async (mongoId) => {
    try {
      const response = await axios.delete(config.apiEndpoint, {
        params: { id: mongoId },
      });
      if (response.data.success) {
        toast.success(response.data.message);
        setLoading(true);
        await refreshItems();
      } else {
        toast.error(response.data.message || "Delete failed");
      }
    } catch {
      toast.error("Failed to delete item");
    }
  };

  useEffect(() => {
    let active = true;
    axios
      .get(config.apiEndpoint)
      .then((response) => {
        if (!active) return;
        if (response.data.success) {
          setItems(response.data[config.listKey] || []);
        } else {
          toast.error(response.data.message || "Failed to load items");
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load items");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [config.apiEndpoint, config.listKey]);

  if (loading) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-4">
      <h1 className="text-xl md:text-2xl font-bold mb-4">{config.heading}</h1>

      <div className="w-full overflow-x-auto border border-gray-300 rounded-md">
        <div className="relative h-[80vh] overflow-y-auto overflow-x-scroll">
          <table className="w-full table-auto border-collapse text-xs sm:text-sm text-gray-900">
            <thead className="sticky top-0 z-10 bg-gray-100 uppercase text-xs">
              <tr>
                {config.columns.map((col) => (
                  <th key={col} className="px-3 py-2 text-left">
                    {col}
                  </th>
                ))}
                <th className="px-3 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y">
              {items.length === 0 ? (
                <tr>
                  <td
                    colSpan={config.columns.length + 1}
                    className="py-12 text-center text-gray-500"
                  >
                    {config.emptyText}
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-3">
                        <Image
                          src={normalizeImageUrl(item.image)}
                          alt={item.title || "listing"}
                          width={48}
                          height={48}
                          className="rounded object-cover w-12 h-12 shrink-0"
                        />
                        <span className="font-semibold line-clamp-2">
                          {item.title || "Untitled"}
                        </span>
                      </div>
                    </td>
                    {config.renderCells(item).map((cell, idx) => (
                      <td key={idx} className="px-3 py-2 whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => deleteItem(item._id)}
                        className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
