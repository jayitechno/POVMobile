import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { ActivityIndicator, Alert, FlatList } from 'react-native';
import { z } from 'zod';

import {
  AnimatedView,
  colors,
  ControlledInput,
  Text,
  TouchableOpacity,
  View,
} from '@/components/ui';
import { type LocationSuggestion, useGooglePlaces } from '@/lib/hooks';

const schema = z.object({
  search: z.string().optional(),
});

type FormType = z.infer<typeof schema>;

type LocationItemProps = {
  location: LocationSuggestion;
  onPress: (location: LocationSuggestion) => void;
};

function LocationItem({ location, onPress }: LocationItemProps) {
  return (
    <TouchableOpacity
      className="mb-3 flex-row items-start gap-3 rounded-xl px-2 py-3"
      onPress={() => onPress(location)}
    >
      <View className="mt-1">
        <Ionicons name="location-outline" size={20} color={colors.gray_4} />
      </View>
      <View className="flex-1">
        <Text className="font-metropolis-medium text-base text-white">
          {location.name}
        </Text>
        <Text className="mt-1 font-metropolis-regular text-sm text-gray_4">
          {location.address}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

function useLocationHandlers() {
  const handleLocationSelect = (location: LocationSuggestion) => {
    Alert.alert('Location Selected', `You selected: ${location.name}`, [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  return {
    handleLocationSelect,
  };
}

function LocationContent({
  control,
  searchQuery,
  locations,
  isLoading,
  handleLocationSelect,
}: {
  control: any;
  searchQuery?: string;
  locations: LocationSuggestion[];
  isLoading: boolean;
  handleLocationSelect: (location: LocationSuggestion) => void;
}) {
  const renderLocationItem = ({ item }: { item: LocationSuggestion }) => (
    <LocationItem location={item} onPress={handleLocationSelect} />
  );

  return (
    <View className="flex-1 bg-background px-6 pb-6 pt-4">
      <AnimatedView index={0}>
        <ControlledInput
          testID="location-search-input"
          control={control}
          name="search"
          placeholder="Search for a location"
          autoCapitalize="words"
          rightIcon={<Ionicons name="search" size={20} color={colors.gray_4} />}
          className="h-16 rounded-2xl border-2 border-searchInputBorder bg-white/10 px-4 font-metropolis-regular text-white"
        />
      </AnimatedView>

      <View className="flex-1">
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={colors.purple} />
            <Text className="mt-4 font-metropolis-regular text-gray_4">
              Searching locations...
            </Text>
          </View>
        ) : (
          searchQuery &&
          searchQuery.trim() && (
            <FlatList
              data={locations}
              renderItem={renderLocationItem}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
              ListEmptyComponent={
                <View className="flex-1 items-center justify-center py-8">
                  <Ionicons
                    name="location-outline"
                    size={48}
                    color={colors.gray_4}
                  />
                  <Text className="mt-4 font-metropolis-medium text-base text-white">
                    No locations found
                  </Text>
                  <Text className="mt-2 text-center font-metropolis-regular text-sm text-gray_4">
                    Try searching for a different location
                  </Text>
                </View>
              }
            />
          )
        )}
      </View>
    </View>
  );
}

export default function AddLocationScreen() {
  const { control, watch } = useForm<FormType>({
    resolver: zodResolver(schema),
  });

  const searchQuery = watch('search');
  const { handleLocationSelect } = useLocationHandlers();

  const {
    data: locations = [],
    isLoading,
    error,
  } = useGooglePlaces(searchQuery || '');

  // Ensure locations is always an array to prevent crashes
  const safeLocations = Array.isArray(locations) ? locations : [];

  if (error) {
    console.error('Google Places API error:', error);
  }

  return (
    <>
      <LocationContent
        control={control}
        searchQuery={searchQuery}
        locations={safeLocations}
        isLoading={isLoading}
        handleLocationSelect={handleLocationSelect}
      />
    </>
  );
}
