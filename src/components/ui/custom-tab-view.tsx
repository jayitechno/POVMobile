import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';

import colors from './colors';
import { Image } from './image';

type TabItem = {
  name: string;
  icon: any;
  component: () => React.ReactElement;
};

type CustomTabViewProps = {
  tabs: TabItem[];
  initialActiveTab?: number;
};

export function CustomTabView({
  tabs,
  initialActiveTab = 0,
}: CustomTabViewProps) {
  const [activeTab, setActiveTab] = useState(initialActiveTab);

  return (
    <>
      {/* Custom Tab Bar */}
      <View className="flex-row bg-transparent">
        {tabs.map((tab, index) => {
          const isActive = activeTab === index;
          const iconColor = isActive ? colors.purple : colors.white + '100';

          return (
            <TouchableOpacity
              key={index}
              onPress={() => setActiveTab(index)}
              className="relative flex-1 items-center justify-center py-4"
            >
              <Image
                source={tab.icon}
                className="size-6"
                tintColor={iconColor}
              />
              {isActive && (
                <View
                  className="absolute inset-x-0 bottom-0 h-1"
                  style={{
                    backgroundColor: colors.purple,
                  }}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Tab Content */}
      <View className="bg-tabBarColor">{tabs[activeTab].component()}</View>
    </>
  );
}
