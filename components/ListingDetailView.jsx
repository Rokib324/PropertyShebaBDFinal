"use client";

import React, { Suspense, use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { normalizeImageUrl } from "@/lib/utils/imageUtils";

const LISTING_CONFIGS = {
  apartment: {
    apiEndpoint: "/api/apartment",
    responseKey: "apartment",
    entityLabel: "Apartment",
    loadingTitle: "Loading Apartment Details",
    backHref: "/#apartment",
    unavailableLabel: "Booked",
    mapData: (data) => {
      const original = Number(data.originalPrice || 0);
      const current = Number(data.discountedPrice || original || 0);
      const discount =
        data.discount > 0
          ? data.discount
          : original > current && original > 0
            ? Math.round(((original - current) / original) * 100)
            : 0;

      return {
        title: data.title,
        subtitle: data.location,
        image: data.image,
        discountPercentage: discount,
        isAvailable: data.isAvailable !== false,
        overviewCards: [
          { label: "Type", value: data.type || "Apartment" },
          { label: "Area Size", value: data.areaSize || "Contact for size" },
          {
            label: "Bed / Bath",
            value:
              data.bedrooms || data.bathrooms
                ? `${data.bedrooms || "-"} Bed / ${data.bathrooms || "-"} Bath`
                : "Flexible",
          },
          { label: "Floor", value: data.floor || "Contact for details" },
        ],
        features: [],
        description: data.description,
        priceRows: [
          ...(original > current
            ? [
                {
                  label: "Original Price",
                  value: `${original.toLocaleString()}৳`,
                  muted: true,
                },
              ]
            : []),
          {
            label: original > current ? "Discounted Price" : "Price",
            value: `${current.toLocaleString()}৳`,
            highlight: true,
          },
          ...(original > current
            ? [
                {
                  label: "You Save",
                  value: `${(original - current).toLocaleString()}৳`,
                  savings: true,
                },
              ]
            : []),
        ],
        infoRows: [
          { label: "Type", value: data.type || "Apartment" },
          { label: "Location", value: data.location },
          ...(data.areaSize ? [{ label: "Area", value: data.areaSize }] : []),
          ...(data.bedrooms ? [{ label: "Bedrooms", value: data.bedrooms }] : []),
          ...(data.bathrooms ? [{ label: "Bathrooms", value: data.bathrooms }] : []),
          ...(data.floor ? [{ label: "Floor", value: data.floor }] : []),
        ],
        ctaTitle: "Interested in this apartment?",
        ctaSubtitle:
          "Contact our expert team for viewing schedules, floor plans, and pricing details.",
        whatsappText: `Hello, I'm interested in the apartment "${data.title}" at ${data.location}. Is it available?`,
      };
    },
  },
  "commercial-space": {
    apiEndpoint: "/api/commercial-space",
    responseKey: "commercialSpace",
    entityLabel: "Commercial Space",
    loadingTitle: "Loading Commercial Space Details",
    backHref: "/#commercial-space",
    unavailableLabel: "Booked",
    mapData: (data) => {
      const original = Number(data.originalPrice || 0);
      const current = Number(data.price || 0);
      const discount =
        original > current && original > 0
          ? Math.round(((original - current) / original) * 100)
          : 0;

      return {
        title: data.title,
        subtitle: [data.spaceType, data.location].filter(Boolean).join(" • "),
        image: data.image,
        discountPercentage: discount,
        isAvailable: data.isAvailable !== false,
        overviewCards: [
          { label: "Space Type", value: data.spaceType || "Commercial" },
          { label: "Area Size", value: data.areaSize || "N/A" },
          { label: "Floor", value: data.floor || "Contact for details" },
          { label: "Parking", value: data.parking || "Ask Agent" },
        ],
        features: Array.isArray(data.features) ? data.features : [],
        description: data.description,
        priceRows: [
          ...(original > current
            ? [
                {
                  label: "Original Price",
                  value: `${original.toLocaleString()}৳`,
                  muted: true,
                },
              ]
            : []),
          {
            label: "Price",
            value: `${current.toLocaleString()}৳`,
            highlight: true,
          },
          ...(data.pricePerSqft
            ? [
                {
                  label: "Price / Sqft",
                  value: `${Number(data.pricePerSqft).toLocaleString()}৳`,
                },
              ]
            : []),
          ...(original > current
            ? [
                {
                  label: "You Save",
                  value: `${(original - current).toLocaleString()}৳`,
                  savings: true,
                },
              ]
            : []),
        ],
        infoRows: [
          { label: "Space Type", value: data.spaceType || "Commercial Space" },
          { label: "Location", value: data.location },
          { label: "Area Size", value: data.areaSize || "N/A" },
          ...(data.floor ? [{ label: "Floor", value: data.floor }] : []),
          ...(data.parking ? [{ label: "Parking", value: data.parking }] : []),
        ],
        ctaTitle: "Interested in this commercial space?",
        ctaSubtitle:
          "Contact our commercial property specialists for site visits and lease/purchase terms.",
        whatsappText: `Hello, I'm interested in the commercial space "${data.title}" (${data.spaceType}) at ${data.location}. Is it available?`,
      };
    },
  },
  rent: {
    apiEndpoint: "/api/rent",
    responseKey: "rent",
    entityLabel: "Rent Listing",
    loadingTitle: "Loading Rent Details",
    backHref: "/#rent",
    unavailableLabel: "Rented",
    mapData: (data) => {
      const original = Number(data.originalRent || 0);
      const current = Number(data.monthlyRent || 0);
      const discount =
        original > current && original > 0
          ? Math.round(((original - current) / original) * 100)
          : 0;

      return {
        title: data.title,
        subtitle: [data.rentalType, data.location].filter(Boolean).join(" • "),
        image: data.image,
        discountPercentage: discount,
        isAvailable: data.isAvailable !== false,
        overviewCards: [
          { label: "Rental Type", value: data.rentalType || "Rental" },
          { label: "Area Size", value: data.areaSize || "N/A" },
          {
            label: "Bed / Bath",
            value:
              data.bedrooms || data.bathrooms
                ? `${data.bedrooms || "-"} Bed / ${data.bathrooms || "-"} Bath`
                : "N/A",
          },
          { label: "Available From", value: data.availableFrom || "Immediate" },
        ],
        features: Array.isArray(data.features) ? data.features : [],
        description: data.description,
        priceRows: [
          ...(original > current
            ? [
                {
                  label: "Original Rent",
                  value: `${original.toLocaleString()}৳/mo`,
                  muted: true,
                },
              ]
            : []),
          {
            label: "Monthly Rent",
            value: `${current.toLocaleString()}৳/mo`,
            highlight: true,
          },
          ...(data.advanceDeposit
            ? [
                {
                  label: "Advance Deposit",
                  value: `${Number(data.advanceDeposit).toLocaleString()}৳`,
                },
              ]
            : []),
        ],
        infoRows: [
          { label: "Rental Type", value: data.rentalType || "Rent" },
          { label: "Location", value: data.location },
          ...(data.areaSize ? [{ label: "Area Size", value: data.areaSize }] : []),
          ...(data.bedrooms ? [{ label: "Bedrooms", value: data.bedrooms }] : []),
          ...(data.bathrooms ? [{ label: "Bathrooms", value: data.bathrooms }] : []),
          ...(data.availableFrom
            ? [{ label: "Available From", value: data.availableFrom }]
            : []),
        ],
        ctaTitle: "Interested in renting this property?",
        ctaSubtitle:
          "Contact us to schedule a viewing and discuss rental terms.",
        whatsappText: `Hello, I'm interested in renting "${data.title}" (${data.rentalType}) at ${data.location}. Is it available?`,
      };
    },
  },
};

function LoadingScreen({ title }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-red-600 mx-auto mb-6"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 bg-red-600 rounded-full animate-pulse"></div>
          </div>
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600">Please wait while we fetch the information...</p>
      </div>
    </div>
  );
}

function ListingDetailContent({ params, kind }) {
  const config = LISTING_CONFIGS[kind];
  const resolvedParams = use(params);
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const contactPhone = process.env.NEXT_PUBLIC_CONTACT_PHONE || "+8801704861100";

  useEffect(() => {
    let active = true;
    const fetchItem = async () => {
      try {
        setIsLoading(true);
        setError(null);
        if (!resolvedParams?.id) {
          setError(`Invalid ${config.entityLabel.toLowerCase()} ID`);
          return;
        }
        const response = await axios.get(config.apiEndpoint, {
          params: { id: resolvedParams.id },
          timeout: 10000,
        });
        if (!active) return;
        const item = response.data?.[config.responseKey];
        if (response.data?.success && item) {
          setData(item);
        } else {
          setError(response.data?.message || `${config.entityLabel} not found`);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            `Failed to load ${config.entityLabel.toLowerCase()} details`
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };

    if (resolvedParams?.id) {
      fetchItem();
    }
    return () => {
      active = false;
    };
  }, [resolvedParams?.id, config.apiEndpoint, config.responseKey, config.entityLabel]);

  if (isLoading) {
    return <LoadingScreen title={config.loadingTitle} />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 flex items-center justify-center px-6">
        <div className="text-center max-w-md mx-auto">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-12 h-12 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            {error ? "Oops! Something went wrong" : `${config.entityLabel} Not Found`}
          </h2>
          <p className="text-gray-600 mb-8 text-lg">
            {error || `This ${config.entityLabel.toLowerCase()} could not be found.`}
          </p>
          <Link
            href="/"
            className="inline-block bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-8 rounded-xl transition-all duration-300 shadow-lg"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const view = config.mapData(data);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <Navbar />

      <section className="relative">
        <div className="relative flex items-center justify-center bg-gray-100 py-4 sm:py-6 md:py-8 px-4 sm:px-6">
          <div className="relative w-full max-w-[1200px] h-[300px] sm:h-[400px] md:h-[500px] lg:h-[650px] overflow-hidden rounded-xl sm:rounded-2xl shadow-2xl">
            <Image
              src={normalizeImageUrl(view.image)}
              alt={view.title}
              fill
              className="object-cover transition-all duration-500"
              loading="eager"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/20 to-transparent"></div>

            {view.discountPercentage > 0 && (
              <div className="absolute top-4 left-4 bg-red-600 text-white px-4 py-2 rounded-xl text-base font-bold shadow-xl">
                -{view.discountPercentage}% OFF
              </div>
            )}

            {!view.isAvailable && (
              <div className="absolute top-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-xl text-base font-bold shadow-xl">
                {config.unavailableLabel}
              </div>
            )}

            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 text-white">
              <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-2 drop-shadow-2xl line-clamp-2">
                {view.title}
              </h1>
              <p className="text-sm sm:text-lg text-white/90 drop-shadow-lg line-clamp-1">
                {view.subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6">
                Overview
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                {view.overviewCards.map((card) => (
                  <div
                    key={card.label}
                    className="text-center p-4 bg-gray-50 rounded-xl"
                  >
                    <h3 className="font-semibold text-gray-800 text-xs sm:text-sm mb-1">
                      {card.label}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">{card.value}</p>
                  </div>
                ))}
              </div>

              {view.features.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3">
                    Features
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {view.features.map((feature, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4">
                  Description
                </h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {view.description || "No description available."}
                </p>
              </div>
            </div>

            <div className="bg-linear-to-r from-red-600 to-red-700 rounded-2xl shadow-xl p-6 sm:p-8 text-white">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="text-center md:text-left">
                  <h3 className="text-xl sm:text-2xl font-bold mb-2">
                    {view.ctaTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-red-100">
                    {view.ctaSubtitle}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <a
                    href={`tel:${contactPhone}`}
                    className="bg-white text-red-600 hover:bg-gray-100 font-semibold py-3 px-6 rounded-xl transition-all text-center shadow-lg"
                  >
                    Call Now
                  </a>
                  <a
                    href={`https://wa.me/${contactPhone.replace(/\D/g, "")}?text=${encodeURIComponent(view.whatsappText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-2 border-white text-white hover:bg-white hover:text-red-600 font-semibold py-3 px-6 rounded-xl transition-all text-center"
                  >
                    WhatsApp Us
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-8 space-y-6">
              <div className="bg-white rounded-2xl shadow-xl p-6 border-t-4 border-red-600">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">
                  Pricing Details
                </h3>
                <div className="space-y-4">
                  {view.priceRows.map((row) => (
                    <div
                      key={row.label}
                      className={`flex justify-between items-center py-3 ${
                        row.savings
                          ? "bg-green-50 rounded-xl px-4"
                          : "border-b border-gray-100"
                      }`}
                    >
                      <span
                        className={`font-medium text-sm sm:text-base ${
                          row.savings ? "text-green-700 font-semibold" : "text-gray-600"
                        }`}
                      >
                        {row.label}
                      </span>
                      <span
                        className={
                          row.muted
                            ? "text-lg text-gray-400 line-through"
                            : row.highlight
                              ? "text-2xl sm:text-3xl font-bold text-red-600"
                              : row.savings
                                ? "text-xl font-bold text-green-600"
                                : "text-lg font-semibold text-gray-800"
                        }
                      >
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4">
                  {config.entityLabel} Information
                </h3>
                <div className="space-y-3">
                  {view.infoRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex justify-between items-center gap-3"
                    >
                      <span className="text-gray-600 text-sm sm:text-base">
                        {row.label}
                      </span>
                      <span className="font-semibold text-gray-800 text-sm sm:text-base text-right">
                        {row.value}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm sm:text-base">
                      Status
                    </span>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                        view.isAvailable
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {view.isAvailable ? "Available" : config.unavailableLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-xl p-6 space-y-3">
                <a
                  href={`tel:${contactPhone}`}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-4 px-6 rounded-xl transition-all text-center block shadow-lg"
                >
                  Contact Agent
                </a>
                <Link
                  href={config.backHref}
                  className="w-full bg-white border-2 border-gray-300 hover:border-red-600 text-gray-700 hover:text-red-600 font-semibold py-4 px-6 rounded-xl transition-all text-center block"
                >
                  Back to Listings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function ListingDetailView({ params, kind }) {
  const config = LISTING_CONFIGS[kind];
  return (
    <Suspense fallback={<LoadingScreen title={config.loadingTitle} />}>
      <ListingDetailContent params={params} kind={kind} />
    </Suspense>
  );
}
