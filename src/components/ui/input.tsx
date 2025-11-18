import * as React from 'react';
import type {
  Control,
  FieldValues,
  Path,
  RegisterOptions,
} from 'react-hook-form';
import { useController } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import { I18nManager, StyleSheet, TouchableOpacity, View } from 'react-native';
import { TextInput as NTextInput } from 'react-native';
import { tv } from 'tailwind-variants';

import colors from './colors';
import { Text } from './text';

const inputTv = tv({
  slots: {
    container: 'mb-6',
    label: 'mb-1 font-metropolis-medium text-base text-gray_4',
    input:
      'mt-0 h-14 rounded-xl bg-inputBackground px-4 py-3 font-metropolis-medium text-base leading-5 text-white',
    inputContainer: 'relative',
    rightIconContainer: 'absolute inset-y-0 right-4 justify-center',
  },

  variants: {
    focused: {
      true: {
        input: 'border-neutral-400 dark:border-neutral-300',
      },
    },
    error: {
      true: {
        input: 'border-danger-600',
      },
    },
    disabled: {
      true: {
        input: 'bg-neutral-800 opacity-60',
      },
    },
    hasRightIcon: {
      true: {
        input: 'pr-16', // Increased from pr-12 to pr-14 for more space
      },
    },
  },
  defaultVariants: {
    focused: false,
    error: false,
    disabled: false,
    hasRightIcon: false,
  },
});

export interface NInputProps extends TextInputProps {
  label?: string;
  disabled?: boolean;
  error?: string;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
}

type TRule<T extends FieldValues> =
  | Omit<
      RegisterOptions<T>,
      'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
    >
  | undefined;

export type RuleType<T extends FieldValues> = { [name in keyof T]: TRule<T> };
export type InputControllerType<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  rules?: RuleType<T>;
};

interface ControlledInputProps<T extends FieldValues>
  extends NInputProps,
    InputControllerType<T> {}

export const Input = React.forwardRef<NTextInput, NInputProps>((props, ref) => {
  const { label, error, testID, rightIcon, onRightIconPress, ...inputProps } =
    props;
  const [isFocussed, setIsFocussed] = React.useState(false);
  const onBlur = React.useCallback(() => setIsFocussed(false), []);
  const onFocus = React.useCallback(() => setIsFocussed(true), []);

  const styles = React.useMemo(
    () =>
      inputTv({
        error: Boolean(error),
        focused: isFocussed,
        disabled: Boolean(props.disabled),
        hasRightIcon: Boolean(rightIcon),
      }),
    [error, isFocussed, props.disabled, rightIcon]
  );

  // Calculate additional padding for RTL support
  const additionalStyle = React.useMemo(() => {
    if (!rightIcon) return {};

    return {
      paddingRight: I18nManager.isRTL ? 16 : 40, // 56px (14 * 4) for icon space
      paddingLeft: I18nManager.isRTL ? 40 : 16,
    };
  }, [rightIcon]);

  return (
    <View className={styles.container()}>
      {label && (
        <Text
          testID={testID ? `${testID}-label` : undefined}
          className={styles.label()}
        >
          {label}
        </Text>
      )}
      <View className={styles.inputContainer()}>
        <NTextInput
          testID={testID}
          ref={ref}
          placeholderTextColor={colors.neutral[400]}
          className={styles.input()}
          onBlur={onBlur}
          onFocus={onFocus}
          {...inputProps}
          style={StyleSheet.flatten([
            { writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr' },
            { textAlign: I18nManager.isRTL ? 'right' : 'left' },
            additionalStyle,
            inputProps.style,
          ])}
        />
        {rightIcon && (
          <TouchableOpacity
            className={styles.rightIconContainer()}
            onPress={onRightIconPress}
            disabled={!onRightIconPress}
            testID={testID ? `${testID}-right-icon` : undefined}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text
          testID={testID ? `${testID}-error` : undefined}
          className="text-sm text-danger-400 dark:text-danger-600"
        >
          {error}
        </Text>
      )}
    </View>
  );
});

// only used with react-hook-form
export function ControlledInput<T extends FieldValues>(
  props: ControlledInputProps<T>
) {
  const { name, control, rules, ...inputProps } = props;

  const { field, fieldState } = useController({ control, name, rules });
  return (
    <Input
      ref={field.ref}
      autoCapitalize="none"
      onChangeText={field.onChange}
      value={(field.value as string) || ''}
      {...inputProps}
      error={fieldState.error?.message}
    />
  );
}
