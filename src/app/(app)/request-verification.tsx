import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Alert, Pressable } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { z } from 'zod';

import { useCheckVerification, useGetAllCountries } from '@/api/settings';
import {
  AnimatedView,
  Button,
  colors,
  ControlledInput,
  ControlledSelect,
  Image,
  Text,
  View,
} from '@/components/ui';
import useMediaPicker from '@/lib/hooks/use-media-picker';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  username: z.string().min(1, 'Username is required'),
  country: z.string().min(1, 'Country is required'),
  email: z.string().email('Please enter a valid email address'),
  documentType: z.string().min(1, 'Document type is required'),
  category: z.string().min(1, 'Category is required'),
});

type FormType = z.infer<typeof schema>;

const documentTypeOptions = [
  { label: 'Passport', value: 'passport' },
  { label: 'ID Card', value: 'id_card' },
  { label: 'Driver License', value: 'driver_license' },
];

const categoryOptions = [
  { label: 'Individual', value: 'individual' },
  { label: 'Business', value: 'business' },
  { label: 'Sports', value: 'sports' },
];

function Step1({
  control,
  countryOptions,
  documentFile,
  onDocumentPick,
  onDocumentRemove,
  canRemoveDocument,
  canUploadDocument,
  isDisabled,
}: {
  control: any;
  countryOptions: { label: string; value: string }[];
  documentFile: any;
  onDocumentPick: () => void;
  onDocumentRemove: () => void;
  canRemoveDocument: boolean;
  canUploadDocument: boolean;
  isDisabled: boolean;
}) {
  return (
    <AnimatedView index={0}>
      <View className="mb-6">
        <Text className="mb-1 font-metropolis-semibold text-xl text-white">
          Step 1
        </Text>
        <Text className="mb-4 text-base text-white/70">
          Confirm authenticity
        </Text>

        <ControlledInput
          testID="verification-name-input"
          control={control}
          name="name"
          placeholder="Enter your name"
          autoCapitalize="words"
          label="Name"
          disabled={isDisabled}
        />

        <ControlledInput
          testID="verification-username-input"
          control={control}
          name="username"
          placeholder="Enter your username"
          autoCapitalize="none"
          label="Username"
          disabled={isDisabled}
        />

        <ControlledSelect
          testID="verification-country-select"
          control={control}
          name="country"
          label="Country"
          options={countryOptions}
          placeholder="Select country"
          maxSnapPoint="80%"
          disabled={isDisabled}
        />

        <ControlledInput
          testID="verification-email-input"
          control={control}
          name="email"
          placeholder="Enter your email address"
          keyboardType="email-address"
          autoCapitalize="none"
          label="Email"
          disabled={isDisabled}
        />

        <ControlledSelect
          testID="verification-document-type-select"
          control={control}
          name="documentType"
          label="Document Type"
          options={documentTypeOptions}
          placeholder="Select document type"
          disabled={isDisabled}
        />

        <View className="mb-4">
          <Text className="mb-1 text-base text-gray_4">Document</Text>
          {documentFile ? (
            <View className="mt-2">
              <Image
                source={{ uri: documentFile.uri }}
                contentFit="cover"
                className="h-48 w-full rounded-xl"
              />
              {canRemoveDocument && (
                <Pressable onPress={onDocumentRemove} className="mt-2 self-end">
                  <Text className="text-sm text-danger-400">
                    Remove Document
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            <Pressable
              onPress={canUploadDocument ? onDocumentPick : undefined}
              disabled={!canUploadDocument}
              className={
                canUploadDocument
                  ? 'mt-2 h-32 items-center justify-center rounded-xl border border-dashed border-gray_4 bg-inputBackground'
                  : 'mt-2 h-32 items-center justify-center rounded-xl border border-dashed border-gray_4 bg-inputBackground opacity-50'
              }
            >
              <Text className="text-base text-gray_4">
                Tap to upload document
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </AnimatedView>
  );
}

function Step2({ control, isDisabled }: { control: any; isDisabled: boolean }) {
  return (
    <AnimatedView index={1}>
      <View className="mb-6">
        <Text className="mb-1 font-metropolis-semibold text-xl text-white">
          Step 2
        </Text>
        <Text className="mb-4 text-base text-white/70">
          Show that the public figure, celebrity or brand your account
          represents is in the public interest
        </Text>

        <ControlledSelect
          testID="verification-category-select"
          control={control}
          name="category"
          label="Category"
          options={categoryOptions}
          placeholder="Select category"
          disabled={isDisabled}
        />
      </View>
    </AnimatedView>
  );
}

export default function RequestVerificationScreen() {
  const { data: verificationData } = useCheckVerification();
  const { data: countriesData } = useGetAllCountries();
  const { handleSubmit, control, reset } = useForm<FormType>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      username: '',
      country: '',
      email: '',
      documentType: '',
      category: '',
    },
  });

  const { media, pickImageWithLibrary, pickImageWithCamera, resetMedia } =
    useMediaPicker();
  const [documentFile, setDocumentFile] = useState<any>(null);
  const [isDocumentFromAPI, setIsDocumentFromAPI] = useState(false);

  // Sync media state with local document file state
  useEffect(() => {
    if (media && !Array.isArray(media)) {
      setDocumentFile(media);
      setIsDocumentFromAPI(false); // Newly uploaded document can be removed
    }
  }, [media]);

  const showDocumentPickerOptions = () => {
    Alert.alert('Select Document', 'Choose how you want to add your document', [
      {
        text: 'Camera',
        onPress: pickImageWithCamera,
      },
      {
        text: 'Photo Library',
        onPress: pickImageWithLibrary,
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleDocumentRemove = () => {
    setDocumentFile(null);
    resetMedia();
  };

  const countryOptions = React.useMemo(() => {
    if (!countriesData?.data) return [];
    return countriesData.data.map((country) => ({
      label: country.name,
      value: country.name,
    }));
  }, [countriesData]);

  useEffect(() => {
    if (verificationData?.data) {
      const { user_details, user_data, verification_details } =
        verificationData.data;
      // Handle both response formats: user_details (initial) or user_data (after request)
      const userInfo = user_data || user_details;
      reset({
        // Prioritize verification_details fields (after request) over user info (initial check)
        name: verification_details?.name || userInfo?.name || '',
        username: verification_details?.username || userInfo?.username || '',
        country: verification_details?.country || '',
        email: verification_details?.email || userInfo?.email || '',
        documentType: verification_details?.document_type || '',
        category: verification_details?.category || '',
      });

      // Set document file if document_file_url exists in response
      if (verification_details?.document_file_url) {
        setDocumentFile({
          uri: verification_details.document_file_url,
          type: 'image',
          name:
            verification_details.document_file_url.split('/').pop() ||
            'document',
        });
        setIsDocumentFromAPI(true);
      }
    }
  }, [verificationData, reset]);

  // Check if status is "requested" - disable submission
  const isRequested = verificationData?.data?.status === 'requested';
  const canRemoveDocument = !isDocumentFromAPI;
  const canUploadDocument = !isRequested;

  const onSubmit = async (data: FormType) => {
    console.log(data);
  };

  return (
    <>
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
      >
        <View className="flex-1 bg-background p-6">
          <View>
            <Step1
              control={control}
              countryOptions={countryOptions}
              documentFile={documentFile}
              onDocumentPick={showDocumentPickerOptions}
              onDocumentRemove={handleDocumentRemove}
              canRemoveDocument={canRemoveDocument}
              canUploadDocument={canUploadDocument}
              isDisabled={isRequested}
            />
            <Step2 control={control} isDisabled={isRequested} />
          </View>
          <AnimatedView index={2}>
            <Button
              label={isRequested ? 'Request Already Submitted' : 'Send Request'}
              onPress={handleSubmit(onSubmit)}
              testID="send-request-button"
              disabled={isRequested}
            />
          </AnimatedView>
        </View>
      </KeyboardAwareScrollView>
    </>
  );
}
