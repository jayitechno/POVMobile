import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView } from 'react-native';

import {
  AnimatedView,
  FocusAwareStatusBar,
  Pressable,
  Text,
  View,
} from '@/components/ui';

type PrivacySection = {
  id: string;
  title: string;
  content: string;
};

const privacySections: PrivacySection[] = [
  {
    id: '1',
    title: 'Data Collection',
    content:
      'We collect information you provide directly to us, such as when you create an account, update your profile, or contact us. This may include your name, email address, phone number, and any other information you choose to provide.',
  },
  {
    id: '2',
    title: 'Use of Information',
    content:
      'We use the information we collect to provide, maintain, and improve our services, process transactions, send you technical notices and support messages, and communicate with you about products, services, and events.',
  },
  {
    id: '3',
    title: 'Third-party Access',
    content:
      'We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy. We may share your information with trusted third parties who assist us in operating our platform.',
  },
  {
    id: '4',
    title: 'User Rights',
    content:
      'You have the right to access, update, or delete your personal information. You may also have the right to restrict or object to certain processing of your data. Contact us if you would like to exercise these rights.',
  },
  {
    id: '5',
    title: 'Contact Information',
    content:
      'If you have any questions about this Privacy Policy, please contact us at privacy@example.com. We will respond to your inquiry within a reasonable timeframe.',
  },
];

type ExpandableSectionProps = {
  section: PrivacySection;
  isExpanded: boolean;
  onToggle: () => void;
  index: number;
};

const ExpandableSection = ({
  section,
  isExpanded,
  onToggle,
  index,
}: ExpandableSectionProps) => (
  <AnimatedView index={index}>
    <View className="mx-6 border-b border-gray-800">
      <Pressable
        onPress={onToggle}
        className="flex-row items-center justify-between py-5"
        accessibilityRole="button"
        accessibilityLabel={`${section.title} section`}
        accessibilityState={{ expanded: isExpanded }}
      >
        <Text className="font-metropolis-medium text-base text-white">
          {section.title}
        </Text>
        <View
          style={{
            transform: [{ rotate: isExpanded ? '180deg' : '0deg' }],
          }}
          className="transition-transform duration-200"
        >
          <Feather name="chevron-down" size={20} color={'#FFFFFF'} />
        </View>
      </Pressable>

      {isExpanded && (
        <View className="pb-4">
          <Text className="text-sm leading-6 text-gray-300">
            {section.content}
          </Text>
        </View>
      )}
    </View>
  </AnimatedView>
);

export default function PrivacyPolicyScreen() {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set()
  );

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  return (
    <>
      <FocusAwareStatusBar />
      <View className="flex-1 bg-background">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingTop: 20 }}
        >
          {privacySections.map((section, index) => (
            <ExpandableSection
              key={section.id}
              section={section}
              isExpanded={expandedSections.has(section.id)}
              onToggle={() => toggleSection(section.id)}
              index={index}
            />
          ))}
        </ScrollView>
      </View>
    </>
  );
}
