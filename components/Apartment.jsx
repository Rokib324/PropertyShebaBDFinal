'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import { normalizeImageUrl } from '@/lib/utils/imageUtils';

const Apartment = () => {
  const [apartments, setApartments] = useState([]);
  const [visibleCount, setVisibleCount] = useState(5);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    axios
      .get('/api/apartment')
      .then((response) => {
        if (active) setApartments(response.data?.apartments || []);
      })
      .catch((error) => {
        console.error('Error fetching apartments:', error);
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

  const visibleApartments = apartments.slice(0, visibleCount);
  const hasMore = visibleCount < apartments.length;

  return (
    <div className="bg-white py-2 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-black mb-4">Apartment Listings</h2>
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
        ) : apartments.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No apartments found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
            {visibleApartments.map((apartment) => (
              <div
                key={apartment._id}
                className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
              >
                <div className="relative">
                  <div className="relative h-64 w-full">
                    <Image
                      src={normalizeImageUrl(apartment.image)}
                      alt={apartment.title}
                      fill
                      className="object-cover"
                    />
                    {apartment.discount > 0 && (
                      <div className="absolute top-3 left-3 bg-red-600 text-white px-2 py-1 rounded-md text-sm font-bold">
                        -{apartment.discount}%
                      </div>
                    )}
                    {apartment.type && (
                      <div className="absolute top-3 right-3 bg-blue-600 text-white px-2 py-1 rounded-md text-xs font-bold">
                        {apartment.type}
                      </div>
                    )}
                  </div>

                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                      {apartment.title}
                    </h3>

                    <p className="text-sm text-gray-600 mb-2">{apartment.location}</p>
                    {(apartment.bedrooms || apartment.areaSize) && (
                      <p className="text-xs text-gray-500 mb-3">
                        {[
                          apartment.bedrooms ? `${apartment.bedrooms} Beds` : null,
                          apartment.bathrooms ? `${apartment.bathrooms} Baths` : null,
                          apartment.areaSize || null,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </p>
                    )}

                    <div className="mb-4">
                      <div className="flex items-center space-x-2">
                        {apartment.originalPrice > apartment.discountedPrice && (
                          <span className="text-lg text-gray-400 line-through">
                            {apartment.originalPrice?.toLocaleString()}৳
                          </span>
                        )}
                        <span className="text-xl font-bold text-gray-900">
                          {apartment.discountedPrice?.toLocaleString()}৳
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/apartment/${apartment._id}`}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg text-center block transition-colors duration-300"
                    >
                      VIEW DETAILS
                    </Link>
                  </div>
                </div>
              </div>
            ))}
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
              {`Load More Apartments (${apartments.length - visibleCount} remaining)`}
            </button>
          )}

          {visibleCount > 5 && (
            <div className="space-y-4 mt-4">
              <p className="text-gray-600 text-lg mb-4">
                Showing {Math.min(visibleCount, apartments.length)} of {apartments.length} apartments
              </p>
              <button
                onClick={handleShowLess}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-300"
              >
                Show Less Apartments
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Apartment;
