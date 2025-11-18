import React from 'react';
import { StyleSheet } from 'react-native';

import { AnimatedView, colors, Text, View } from '@/components/ui';
import { translate } from '@/lib/i18n';

type OtpResendProps = {
  onResend: () => void;
  disabled?: boolean;
};

export function OtpResend({ onResend, disabled = false }: OtpResendProps) {
  return (
    <AnimatedView index={3}>
      <View style={styles.container}>
        <Text style={styles.text}>
          {translate('otp.did_not_receive_code')}{' '}
          <Text
            style={[
              styles.resendText,
              disabled ? styles.disabledText : styles.enabledText,
            ]}
            onPress={disabled ? undefined : onResend}
          >
            {translate('otp.resend_code')}
          </Text>
        </Text>
      </View>
    </AnimatedView>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
    marginTop: 8,
    alignItems: 'center',
  },
  text: {
    color: colors.gray_5,
  },
  resendText: {
    fontFamily: 'Metropolis-SemiBold',
  },
  enabledText: {
    color: colors.purple,
  },
  disabledText: {
    color: colors.neutral[400],
  },
});
