import React from 'react';
import { View } from 'react-native';

import { Checkbox, Text } from '@/components/ui';
import { translate } from '@/lib/i18n';

type TermsCheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export const TermsCheckbox = ({ checked, onChange }: TermsCheckboxProps) => {
  return (
    <View className="flex-row items-start">
      <Checkbox
        checked={checked}
        onChange={onChange}
        className="top-[5px]"
        hitSlop={15}
        accessibilityLabel={`${translate('login.terms.agreement')} ${translate('login.terms.terms')}, ${translate('login.terms.privacy')}`}
      />
      <Text className="text-text-secondary ml-2 text-sm text-white">
        {translate('login.terms.agreement')}{' '}
        <Text className="text-sm text-purple underline">
          {translate('login.terms.terms')}
        </Text>{' '}
        {translate('login.terms.and')}{' '}
        <Text className="text-sm text-purple underline">
          {translate('login.terms.privacy')}
        </Text>
      </Text>
    </View>
  );
};
