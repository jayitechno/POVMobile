import { MaterialIcons } from '@expo/vector-icons';
import type { AxiosError } from 'axios';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

import { useResendOtp, useVerifyOtp } from '@/api/auth';
import {
  OtpHeader,
  OtpInput,
  OtpResend,
  OtpVerifyButton,
} from '@/components/otp';
import {
  AnimatedView,
  colors,
  FocusAwareStatusBar,
  SafeAreaContainer,
  showSuccessMessage,
  Text,
  View,
} from '@/components/ui';
import { signIn } from '@/lib';
import { translate } from '@/lib/i18n';

type OtpSource = 'signup' | 'forgot-password';

type ApiErrorResponse = {
  errors?: {
    otp?: string[];
    [key: string]: string[] | undefined;
  };
  message?: string;
  status_code?: number;
  success?: boolean;
};

const getHeaderContent = (source: OtpSource, email?: string) => {
  if (source === 'forgot-password') {
    return {
      title: translate('otp.forgot_password_title'),
      subtitle: email
        ? `${translate('otp.enter_code_forgot_password')} ${email}`
        : translate('otp.enter_code_forgot_password'),
    };
  }
  return {
    title: translate('otp.verification'),
    subtitle: email
      ? `${translate('otp.enter_code')} ${email}`
      : translate('otp.enter_code'),
  };
};

const getButtonLabel = (source: OtpSource) => {
  if (source === 'forgot-password') {
    return translate('otp.reset_password');
  }
  return translate('otp.verify');
};

const extractOtpError = (error: AxiosError): string => {
  const errorData = error.response?.data as ApiErrorResponse;

  if (errorData?.errors?.otp && errorData.errors.otp.length > 0) {
    return errorData.errors.otp[0];
  }

  if (errorData?.message) {
    return errorData.message;
  }

  return 'OTP verification failed';
};

function useOtpVerification(user_id: string, router: any, source: OtpSource) {
  const { mutate: verifyOtp, isPending } = useVerifyOtp();

  const handleOtpVerification = (
    otpValue: string,
    setOtpError: (error: string) => void,
    setOtpValue: (value: string) => void
  ) => {
    if (user_id) {
      verifyOtp(
        {
          user_id: parseInt(user_id),
          otp: parseInt(otpValue),
        },
        {
          onSuccess: (response) => {
            setOtpError('');

            // Handle navigation based on source
            if (source === 'forgot-password') {
              router.push(`/reset-password?user_id=${user_id}`);
            } else {
              // Sign in the user with the tokens from the response for signup flow
              if (response.data.access_token && response.data.refresh_token) {
                signIn({
                  access: response.data.access_token,
                  refresh: response.data.refresh_token,
                  session_key: response.data.session_key,
                });
              }
              router.push('/congratulation');
            }
          },
          onError: (error) => {
            setOtpValue('');
            setOtpError(extractOtpError(error));
          },
        }
      );
    }
  };

  return { handleOtpVerification, isPending };
}

function useOtpResend(user_id: string) {
  const { mutate: resendOtp, isPending: isResending } = useResendOtp();

  const handleResendCode = (
    setOtpError: (error: string) => void,
    setOtpValue: (value: string) => void
  ) => {
    if (user_id) {
      resendOtp(
        {
          user_id: parseInt(user_id),
        },
        {
          onSuccess: (response) => {
            showSuccessMessage(response?.message || 'OTP sent successfully');
            setOtpError('');
            setOtpValue('');
          },
          onError: (error) => {
            setOtpError(extractOtpError(error));
          },
        }
      );
    }
  };

  return { handleResendCode, isResending };
}

export default function OTPVerify() {
  const router = useRouter();
  const { source, user_id, email } = useLocalSearchParams<{
    source: OtpSource;
    user_id: string;
    email: string;
  }>();
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');
  const { handleOtpVerification, isPending } = useOtpVerification(
    user_id,
    router,
    source
  );
  const { handleResendCode, isResending } = useOtpResend(user_id);

  const handleOtpChange = (value: string) => {
    setOtpValue(value);
    if (otpError) {
      setOtpError('');
    }
  };

  const handleVerify = () => {
    if (otpValue.length === 4) {
      handleOtpVerification(otpValue, setOtpError, setOtpValue);
    }
  };

  const onResendCode = () => {
    handleResendCode(setOtpError, setOtpValue);
  };

  const { title, subtitle } = getHeaderContent(source, email);
  const buttonLabel = getButtonLabel(source);

  return (
    <>
      <FocusAwareStatusBar />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.background }}
        behavior="padding"
      >
        <SafeAreaContainer
          style={{ flex: 1, backgroundColor: colors.background }}
          edges={['bottom']}
        >
          <View className="mt-4 flex-1 bg-background px-6 " style={{}}>
            <OtpHeader title={title} subtitle={subtitle} />

            <AnimatedView index={1}>
              <OtpInput value={otpValue} onChangeText={handleOtpChange} />
              {otpError ? (
                <View className="mt-2 flex-row items-center justify-center gap-2">
                  <MaterialIcons
                    name="error"
                    size={18}
                    color={colors.danger[400]}
                  />
                  <Text className="text-sm text-danger-400 dark:text-danger-600">
                    {otpError}
                  </Text>
                </View>
              ) : null}
            </AnimatedView>

            {source === 'forgot-password' ? <View className="flex-1" /> : null}

            <OtpVerifyButton
              onVerify={handleVerify}
              disabled={otpValue.length !== 4 || isPending || isResending}
              loading={isPending || isResending}
              label={buttonLabel}
            />

            <OtpResend onResend={onResendCode} disabled={isResending} />
          </View>
        </SafeAreaContainer>
      </KeyboardAvoidingView>
    </>
  );
}
