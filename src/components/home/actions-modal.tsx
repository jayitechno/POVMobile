import {
  MaterialCommunityIcons,
  MaterialIcons,
  Octicons,
} from '@expo/vector-icons';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Button, colors, Modal, Text, View } from '@/components/ui';

type Props = {
  modalRef: React.RefObject<BottomSheetModal | null>;
};

export function ActionsModal({ modalRef }: Props) {
  const [showReportReasons, setShowReportReasons] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);

  const reportReasons = [
    'Harassment',
    'Fraud or Scam',
    'Hateful speech',
    'Violence or threats',
    'Sexual Content',
    'Child exploitation',
    'Dangerous or extremist organizations',
    'Graphic Content',
    'Self-harm',
    'Infringement',
  ];

  const handleReport = () => {
    setShowReportReasons(true);
  };

  const handleCloseReport = () => {
    if (showReportReasons) {
      setShowReportReasons(false);
      setSelectedReason(null);
    } else {
      modalRef?.current?.close();
    }
  };

  const handleSubmitReport = () => {
    modalRef.current?.dismiss();
    // Add report submission logic here
    console.log('Report submitted with reason:', selectedReason);
  };

  const handleNotInterested = () => {
    modalRef.current?.dismiss();
    // Add not interested logic here
  };

  const handleSaveVideo = () => {
    modalRef.current?.dismiss();
    // Add save video logic here
  };

  const handleInterested = () => {
    modalRef.current?.dismiss();
    // Add interested logic here
  };

  return (
    <Modal
      ref={modalRef}
      snapPoints={showReportReasons ? ['85%'] : ['25%']}
      backgroundStyle={styles.modalBackground}
      handleIndicatorStyle={styles.handleIndicator}
      showHeader={!showReportReasons}
      onDismiss={() => {
        setSelectedReason(null);
        setShowReportReasons(false);
      }}
    >
      {showReportReasons ? (
        // Report Reasons List
        <View className="flex-1">
          {/* Inline Header */}
          <View className="flex-row items-center justify-between bg-tabBarColor px-6 py-4">
            <Text className="font-metropolis-semibold text-2xl text-gray_6">
              Report
            </Text>
            <Pressable onPress={handleCloseReport} hitSlop={16}>
              <MaterialIcons name="close" size={24} color="white" />
            </Pressable>
          </View>
          <View className="flex-1 px-6">
            {/* Reasons List */}
            <View className="flex-1">
              {reportReasons.map((reason, index) => (
                <Pressable
                  key={index}
                  className="mb-2 flex-row items-center justify-between py-3"
                  onPress={() => setSelectedReason(reason)}
                >
                  <Text className="font-metropolis-regular text-base text-white">
                    {reason}
                  </Text>
                  <View style={styles.radioContainer}>
                    {selectedReason === reason && (
                      <View style={styles.radioSelected} />
                    )}
                  </View>
                </Pressable>
              ))}
              <Button
                label="Submit"
                onPress={handleSubmitReport}
                disabled={!selectedReason}
              />
            </View>
          </View>
        </View>
      ) : (
        // Main Actions
        <View className="flex-1 flex-row items-center justify-between">
          <View className="flex-1 items-center">
            <Pressable
              className="mb-3 size-14 items-center justify-center rounded-full bg-actionButton"
              onPress={handleReport}
            >
              <MaterialIcons name="warning-amber" size={20} color="white" />
            </Pressable>
            <Text className="text-center font-metropolis-regular text-base text-white">
              Report
            </Text>
          </View>

          <View className="flex-1 items-center">
            <Pressable
              className="mb-3 size-14 items-center justify-center rounded-full bg-actionButton"
              onPress={handleInterested}
            >
              <MaterialCommunityIcons
                name="heart-outline"
                size={20}
                color="white"
              />
            </Pressable>
            <Text className="text-center font-metropolis-regular text-base text-white">
              Interested
            </Text>
          </View>

          <View className="flex-1 items-center">
            <Pressable
              className="mb-3 size-14 items-center justify-center rounded-full bg-actionButton"
              onPress={handleNotInterested}
            >
              <MaterialCommunityIcons
                name="heart-broken-outline"
                size={20}
                color="white"
              />
            </Pressable>
            <Text className="text-center font-metropolis-regular text-base text-white">
              Not interested
            </Text>
          </View>

          <View className="flex-1 items-center">
            <Pressable
              className="mb-3 size-14 items-center justify-center rounded-full bg-actionButton"
              onPress={handleSaveVideo}
            >
              <Octicons name="download" size={20} color="white" />
            </Pressable>
            <Text className="text-center font-metropolis-regular text-base text-white">
              Save video
            </Text>
          </View>
        </View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackground: {
    backgroundColor: colors.tabBarColor,
  },
  handleIndicator: {
    backgroundColor: 'transparent',
  },
  radioContainer: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#E0D5E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.purple,
  },
});
