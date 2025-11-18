import React, { useState } from 'react';

import { useTaggedPeople } from '@/lib/tagged-people';

import { DraggableTaggedUser } from './draggable-tagged-user';
import { DropZone } from './drop-zone';

type StoryOverlayProps = {
  imageIndex: number;
};

export function StoryOverlay({ imageIndex }: StoryOverlayProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  // Use the new per-image methods
  const taggedUsers = useTaggedPeople.use.getTaggedPeopleForImage()(imageIndex);
  const removeTaggedPersonFromImage =
    useTaggedPeople.use.removeTaggedPersonFromImage();
  const updateTaggedPersonPositionForImage =
    useTaggedPeople.use.updateTaggedPersonPositionForImage();

  const getInitialPosition = (index: number) => {
    // Spread tagged users across the screen with some randomness
    const baseX = 50 + ((index * 80) % 200);
    const baseY = 150 + ((index * 60) % 300);
    return { x: baseX, y: baseY };
  };

  // Handle position drop (update store with final position)
  const handlePositionDrop = (userId: number, x: number, y: number) => {
    // This is called when user drops the tag - now we update the store
    updateTaggedPersonPositionForImage(imageIndex, userId, { x, y });
  };

  const handleDelete = (userId: number) => {
    removeTaggedPersonFromImage(imageIndex, userId);
  };

  const handleDragStart = () => {
    setIsDragActive(true);
  };

  const handleDragEnd = () => {
    setIsDragActive(false);
  };

  return (
    <>
      {/* Drop zone - only visible when dragging */}
      {taggedUsers.length > 0 && <DropZone isDragActive={isDragActive} />}

      {/* Tagged users */}
      {taggedUsers.map((user, index) => {
        // Use saved position if available, otherwise use calculated initial position
        const initialPos = user.position || getInitialPosition(index);
        return (
          <DraggableTaggedUser
            key={user.user_id}
            user={user}
            initialX={initialPos.x}
            initialY={initialPos.y}
            onPositionDrop={handlePositionDrop}
            onDelete={handleDelete}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          />
        );
      })}
    </>
  );
}
