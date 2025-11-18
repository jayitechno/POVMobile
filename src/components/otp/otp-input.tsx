import { useCallback } from 'react';
import { Keyboard, TextInput } from 'react-native';
import {
  CodeField,
  Cursor,
  type RenderCellOptions,
} from 'react-native-confirmation-code-field';

import { Image, Text, View } from '@/components/ui';
import { lock } from '@/lib/images';

const CELL_COUNT = 4;

type OtpInputProps = {
  value: string;
  onChangeText: (text: string) => void;
};

export function OtpInput({ value, onChangeText }: OtpInputProps) {
  const handleChangeText = useCallback(
    (text: string) => {
      // Only allow numeric characters
      const numericText = text.replace(/[^0-9]/g, '');
      onChangeText(numericText);

      // Dismiss keyboard when OTP is complete
      if (numericText.length === CELL_COUNT) {
        Keyboard.dismiss();
      }
    },
    [onChangeText]
  );

  const renderCell = useCallback(
    ({ index, symbol, isFocused }: RenderCellOptions) => (
      <View
        key={index}
        className={`mx-2 size-[60px] items-center justify-center rounded-xl border  ${
          isFocused ? 'border-otpInputBorder' : 'border-otpInputBorder'
        }`}
      >
        <Text className="font-metropolis-semibold text-3xl text-gray_6">
          {symbol || (isFocused ? <Cursor /> : ' ')}
        </Text>
      </View>
    ),
    []
  );

  return (
    <View className="items-center">
      <Image
        source={lock}
        className="size-24"
        contentFit="contain"
        style={{ marginBottom: 30 }}
      />
      <CodeField
        value={value}
        onChangeText={handleChangeText}
        cellCount={CELL_COUNT}
        keyboardType="number-pad"
        onSubmitEditing={() => Keyboard.dismiss()}
        rootStyle={{
          flexDirection: 'row',
          justifyContent: 'center',
          marginVertical: 16,
        }}
        renderCell={renderCell}
        InputComponent={TextInput}
        autoFocus={true}
        autoCorrect={false}
        autoComplete="off"
        textContentType="oneTimeCode"
      />
    </View>
  );
}
