'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import { normalizeImageUrl } from '@/lib/utils/imageUtils';

const Rent = () => {
  const [rents, setRents] = useState([]);
  const [visibleCount, setVisibleCount] = useState(5);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axios
      .get('/api/rent')
      .then((response) => {
        if (!active) return;
        if (response.data.success) {
          setRents(response.data.rents || []);
        } else {
          setRents([]);
        }
      })
      .catch((error) => {
        console.error('Error fetching rent listings:', error);
        if (active) setRents([]);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 5);
  };

  const handleShowLess = () => {
    setVisibleCount(5);
  };

  const visibleItems = rents.slice(0, visibleCount);
  const hasMore = visibleCount < rents.length;

  return (
    <div className="bg-white py-2 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-black mb-4">Rent Listings</h2>
          <div className="flex items-center justify-center">
            <div className="w-16 h-1 bg-red-600 rounded-full"></div>
            <div className="w-2 h-2 bg-red-600 rounded-full mx-2"></div>
            <div className="w-2 h-2 bg-red-600 rounded-full"></div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
          </div>
        ) : rents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No rental listings found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {visibleItems.map((item) => {
              const discountPercentage =
                item.originalRent && item.monthlyRent && item.originalRent > item.monthlyRent
                  ? Math.round(((item.originalRent - item.monthlyRent) / item.originalRent) * 100)
                  : 0;

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="relative">
                    <div className="relative h-64 w-full">
                      <Image
                        src={normalizeImageUrl(item.image)}
                        alt={item.title || 'Rent property'}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 20vw"
                        className="object-cover"
                      />

                      {discountPercentage > 0 && (
                        <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 rounded-md text-sm font-bold">
                          -{discountPercentage}%
                        </div>
                      )}

                      {item.rentalType && (
                        <div className="absolute top-3 right-3 bg-green-600 text-white px-2 py-1 rounded-md text-xs font-bold">
                          {item.rentalType}
                        </div>
                      )}

                      {item.isAvailable === false && (
                        <div className="absolute bottom-3 right-3 bg-gray-800 text-white px-2 py-1 rounded-md text-xs font-semibold">
                          Rented
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                        {item.title}
                      </h3>

                      <p className="text-sm text-gray-600 mb-2">{item.location}</p>
                      {(item.bedrooms || item.areaSize) && (
                        <p className="text-xs text-gray-500 mb-3">
                          {[
                            item.bedrooms ? `${item.bedrooms} Beds` : null,
                            item.bathrooms ? `${item.bathrooms} Baths` : null,
                            item.areaSize || null,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      )}

                      <div className="mb-4">
                        <div className="flex items-center space-x-2">
                          {item.originalRent && item.originalRent > item.monthlyRent && (
                            <span className="text-lg text-gray-400 line-through">
                              {item.originalRent.toLocaleString()}৳
                            </span>
                          )}
                          <span className="text-xl font-bold text-gray-900">
                            {item.monthlyRent ? `${item.monthlyRent.toLocaleString()}৳` : '0৳'}
                            <span className="text-xs font-normal text-gray-500">/mo</span>
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/rent/${item._id}`}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg text-center block transition-colors duration-300"
                      >
                        VIEW DETAILS
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="text-center mt-12">
          {hasMore && (
            <button
              onClick={handleLoadMore}
              disabled={isLoading}
              className={`font-semibold py-3 px-8 rounded-lg transition-colors duration-300 ${
                isLoading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
              }`}
            >
              {`Load More Rent Listings (${rents.length - visibleCount} remaining)`}
            </button>
          )}

          {visibleCount > 5 && rents.length > 5 && (
            <div className="space-y-4 mt-6">
              <p className="text-gray-600 text-lg mb-4">
                Showing {Math.min(visibleCount, rents.length)} of {rents.length} listings
              </p>
              <button
                onClick={handleShowLess}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-300"
              >
                Show Less Listings
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Rent;
