import { create } from 'zustand';

import { createSelectors } from '../utils';

export type TaggedPerson = {
  user_id: number;
  username: string;
  position?: {
    x: number;
    y: number;
  };
};

// Helper function to generate default position based on existing users count
const getDefaultPosition = (index: number) => {
  const baseX = 50 + ((index * 80) % 200);
  const baseY = 150 + ((index * 60) % 300);
  return { x: baseX, y: baseY };
};

interface TaggedPeopleState {
  // Changed from single array to map with image index as key
  taggedPeopleByImage: Map<number, TaggedPerson[]>;

  // Get tagged people for specific image index
  getTaggedPeopleForImage: (imageIndex: number) => TaggedPerson[];

  // Set tagged people for specific image index
  setTaggedPeopleForImage: (imageIndex: number, people: TaggedPerson[]) => void;

  // Add tagged person to specific image index
  addTaggedPersonToImage: (imageIndex: number, person: TaggedPerson) => void;

  // Add tagged person with position to specific image index
  addTaggedPersonWithPositionToImage: (
    imageIndex: number,
    person: Omit<TaggedPerson, 'position'>,
    position: { x: number; y: number }
  ) => void;

  // Update tagged person position for specific image index
  updateTaggedPersonPositionForImage: (
    imageIndex: number,
    userId: number,
    position: { x: number; y: number }
  ) => void;

  // Remove tagged person from specific image index
  removeTaggedPersonFromImage: (imageIndex: number, userId: number) => void;

  // Clear tagged people for specific image index
  clearTaggedPeopleForImage: (imageIndex: number) => void;

  // Clear all tagged people
  clearAllTaggedPeople: () => void;

  // Get tagged people count for specific image index
  getTaggedPeopleCountForImage: (imageIndex: number) => number;

  // Legacy methods for backward compatibility (use image index 0)
  taggedPeople: TaggedPerson[];
  setTaggedPeople: (people: TaggedPerson[]) => void;
  addTaggedPerson: (person: TaggedPerson) => void;
  addTaggedPersonWithPosition: (
    person: Omit<TaggedPerson, 'position'>,
    position: { x: number; y: number }
  ) => void;
  updateTaggedPersonPosition: (
    userId: number,
    position: { x: number; y: number }
  ) => void;
  removeTaggedPerson: (userId: number) => void;
  clearTaggedPeople: () => void;
  getTaggedPeopleCount: () => number;
}

const _useTaggedPeople = create<TaggedPeopleState>((set, get) => ({
  taggedPeopleByImage: new Map(),

  getTaggedPeopleForImage: (imageIndex) => {
    const state = get();
    return state.taggedPeopleByImage.get(imageIndex) || [];
  },

  setTaggedPeopleForImage: (imageIndex, people) =>
    set((state) => {
      const newMap = new Map(state.taggedPeopleByImage);
      newMap.set(imageIndex, people);
      return { taggedPeopleByImage: newMap };
    }),

  addTaggedPersonToImage: (imageIndex, person) =>
    set((state) => {
      const currentPeople = state.taggedPeopleByImage.get(imageIndex) || [];
      const exists = currentPeople.find((p) => p.user_id === person.user_id);

      if (!exists) {
        const personWithPosition = person.position
          ? person
          : {
              ...person,
              position: getDefaultPosition(currentPeople.length),
            };

        const newMap = new Map(state.taggedPeopleByImage);
        newMap.set(imageIndex, [...currentPeople, personWithPosition]);
        return { taggedPeopleByImage: newMap };
      }
      return state;
    }),

  addTaggedPersonWithPositionToImage: (imageIndex, person, position) =>
    set((state) => {
      const currentPeople = state.taggedPeopleByImage.get(imageIndex) || [];
      const exists = currentPeople.find((p) => p.user_id === person.user_id);

      if (!exists) {
        const newMap = new Map(state.taggedPeopleByImage);
        newMap.set(imageIndex, [...currentPeople, { ...person, position }]);
        return { taggedPeopleByImage: newMap };
      } else {
        // If person exists, update their position
        const updatedPeople = currentPeople.map((p) =>
          p.user_id === person.user_id ? { ...p, position } : p
        );
        const newMap = new Map(state.taggedPeopleByImage);
        newMap.set(imageIndex, updatedPeople);
        return { taggedPeopleByImage: newMap };
      }
    }),

  updateTaggedPersonPositionForImage: (imageIndex, userId, position) =>
    set((state) => {
      const currentPeople = state.taggedPeopleByImage.get(imageIndex) || [];
      const updatedPeople = currentPeople.map((p) =>
        p.user_id === userId ? { ...p, position } : p
      );
      const newMap = new Map(state.taggedPeopleByImage);
      newMap.set(imageIndex, updatedPeople);
      return { taggedPeopleByImage: newMap };
    }),

  removeTaggedPersonFromImage: (imageIndex, userId) =>
    set((state) => {
      const currentPeople = state.taggedPeopleByImage.get(imageIndex) || [];
      const filteredPeople = currentPeople.filter((p) => p.user_id !== userId);
      const newMap = new Map(state.taggedPeopleByImage);
      newMap.set(imageIndex, filteredPeople);
      return { taggedPeopleByImage: newMap };
    }),

  clearTaggedPeopleForImage: (imageIndex) =>
    set((state) => {
      const newMap = new Map(state.taggedPeopleByImage);
      newMap.set(imageIndex, []);
      return { taggedPeopleByImage: newMap };
    }),

  clearAllTaggedPeople: () => set({ taggedPeopleByImage: new Map() }),

  getTaggedPeopleCountForImage: (imageIndex) => {
    const state = get();
    return (state.taggedPeopleByImage.get(imageIndex) || []).length;
  },

  // Legacy methods for backward compatibility (use image index 0)
  get taggedPeople() {
    return get().getTaggedPeopleForImage(0);
  },

  setTaggedPeople: (people) => get().setTaggedPeopleForImage(0, people),

  addTaggedPerson: (person) => get().addTaggedPersonToImage(0, person),

  addTaggedPersonWithPosition: (person, position) =>
    get().addTaggedPersonWithPositionToImage(0, person, position),

  updateTaggedPersonPosition: (userId, position) =>
    get().updateTaggedPersonPositionForImage(0, userId, position),

  removeTaggedPerson: (userId) => get().removeTaggedPersonFromImage(0, userId),

  clearTaggedPeople: () => get().clearTaggedPeopleForImage(0),

  getTaggedPeopleCount: () => get().getTaggedPeopleCountForImage(0),
}));

export const useTaggedPeople = createSelectors(_useTaggedPeople);
