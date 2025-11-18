import React from 'react';

import { AnimatedView, Button } from '@/components/ui';
import { translate } from '@/lib/i18n';

type OtpVerifyButtonProps = {
  onVerify: () => void;
  disabled: boolean;
  loading?: boolean;
  label?: string;
};

export function OtpVerifyButton({
  onVerify,
  disabled,
  loading = false,
  label = translate('otp.verify'),
}: OtpVerifyButtonProps) {
  return (
    <AnimatedView index={2}>
      <Button
        testID="verify-button"
        label={label}
        onPress={onVerify}
        disabled={disabled}
        loading={loading}
      />
    </AnimatedView>
  );
}
