import { Env } from '@env';
import { useQuery } from '@tanstack/react-query';

import { useDebounce } from '@/lib/hooks/use-debounce';

type GooglePlaceResult = {
  place_id: string;
  formatted_address: string;
  name: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  types: string[];
  vicinity?: string;
};

type GooglePlacesResponse = {
  results: GooglePlaceResult[];
  status: string;
};

type LocationSuggestion = {
  id: string;
  name: string;
  address: string;
  placeId: string;
  lat: number;
  lng: number;
  types: string[];
};

const GOOGLE_PLACES_API_URL =
  'https://maps.googleapis.com/maps/api/place/textsearch/json';

function useGooglePlaces(searchQuery: string) {
  const debouncedQuery = useDebounce(searchQuery, 300);

  return useQuery({
    queryKey: ['google-places', debouncedQuery],
    queryFn: async (): Promise<LocationSuggestion[]> => {
      if (!debouncedQuery.trim()) {
        return [];
      }

      const apiKey = Env.GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        throw new Error('Google Maps API key not found');
      }

      const params = new URLSearchParams({
        query: debouncedQuery,
        key: apiKey,
        type: 'establishment|point_of_interest|locality|sublocality|neighborhood',
        fields: 'place_id,formatted_address,name,geometry,types,vicinity',
      });

      const response = await fetch(`${GOOGLE_PLACES_API_URL}?${params}`);

      if (!response.ok) {
        throw new Error('Failed to fetch places');
      }

      const data: GooglePlacesResponse = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(`Google Places API error: ${data.status}`);
      }

      // Ensure results array exists
      if (!Array.isArray(data.results)) {
        return [];
      }

      return data.results
        .filter((place) => {
          // Filter out places with invalid coordinates
          const lat = place.geometry.location.lat;
          const lng = place.geometry.location.lng;
          return (
            typeof lat === 'number' &&
            typeof lng === 'number' &&
            !isNaN(lat) &&
            !isNaN(lng) &&
            isFinite(lat) &&
            isFinite(lng)
          );
        })
        .map((place) => ({
          id: place.place_id,
          name: place.name,
          address: place.vicinity || place.formatted_address,
          placeId: place.place_id,
          lat: place.geometry.location.lat,
          lng: place.geometry.location.lng,
          types: place.types,
        }));
    },
    enabled: !!debouncedQuery.trim(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
}

export { useGooglePlaces };
export type { LocationSuggestion };
