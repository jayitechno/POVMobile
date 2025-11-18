import IMGLYEditor, {
  EditorPreset,
  EditorSettingsModel,
  SourceType,
} from '@imgly/editor-react-native';

import { Env } from '@/lib/env';

// Helper function to get user ID
const getUserId = (userId?: string): string => {
  return userId || `user_${Date.now()}`;
};

const getLicenseKey = (licenseKey?: string): string => {
  return licenseKey || Env.IMGLY_LICENSE_KEY;
};

// Generic editor function to reduce code duplication
const openEditor = async (config: {
  sourceUri: string;
  type: SourceType;
  preset: EditorPreset;
  licenseKey?: string;
  userId?: string;
}) => {
  const settings = new EditorSettingsModel({
    license: getLicenseKey(config.licenseKey),
    userId: getUserId(config.userId),
  });

  return await IMGLYEditor?.openEditor(
    settings,
    { source: config.sourceUri, type: config.type },
    config.preset
  );
};

// Image editor
export const design_editor_solution = async (
  sourceUri: string,
  licenseKey?: string,
  userId?: string
) => {
  try {
    return await openEditor({
      sourceUri,
      type: SourceType.IMAGE,
      preset: EditorPreset.PHOTO,
      licenseKey,
      userId,
    });
  } catch (error) {
    console.error('Design editor error:', error);
    throw error;
  }
};

// Video editor
export const video_editor_solution = async (
  sourceUri: string,
  licenseKey?: string,
  userId?: string
) => {
  try {
    return await openEditor({
      sourceUri,
      type: SourceType.VIDEO,
      preset: EditorPreset.VIDEO,
      licenseKey,
      userId,
    });
  } catch (error) {
    console.error('Video editor error:', error);
    throw error;
  }
};

// Check if editor is available
export const isEditorAvailable = (): boolean => {
  return IMGLYEditor != null;
};
