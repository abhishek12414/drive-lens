import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { TextInput, HelperText, Text, useTheme } from "react-native-paper";
import { useField } from "formik";
import type { MD3Theme } from "react-native-paper";

interface FormFieldProps {
  name: string;
  label: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoComplete?: string;
  multiline?: boolean;
  numberOfLines?: number;
  disabled?: boolean;
  leftIcon?: string;
  helperText?: string;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  onSubmitEditing?: () => void;
  inputRef?: React.Ref<any>;
}

const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "none",
  autoComplete,
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  leftIcon,
  helperText,
  returnKeyType,
  onSubmitEditing,
  inputRef,
}) => {
  const [field, meta, helpers] = useField(name);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const theme = useTheme<MD3Theme>();
  const hasError = meta.touched && !!meta.error;

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        label={label}
        placeholder={placeholder}
        value={field.value}
        onChangeText={helpers.setValue}
        onBlur={() => helpers.setTouched(true)}
        mode="outlined"
        error={hasError}
        secureTextEntry={secureTextEntry && !passwordVisible}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete as any}
        multiline={multiline}
        numberOfLines={numberOfLines}
        disabled={disabled}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        left={
          leftIcon ? (
            <TextInput.Icon
              icon={leftIcon}
              color={hasError ? theme.colors.error : theme.colors.onSurfaceVariant}
              size={20}
            />
          ) : undefined
        }
        right={
          secureTextEntry ? (
            <TextInput.Icon
              icon={passwordVisible ? "eye-off" : "eye"}
              onPress={() => setPasswordVisible(!passwordVisible)}
              color={theme.colors.onSurfaceVariant}
              size={20}
              accessibilityLabel="Toggle password visibility"
            />
          ) : undefined
        }
        outlineStyle={styles.outline}
        style={styles.input}
      />
      {hasError && (
        <HelperText type="error" visible={hasError} style={styles.errorText}>
          {meta.error}
        </HelperText>
      )}
      {!hasError && helperText && (
        <Text variant="labelSmall" style={[styles.helper, { color: theme.colors.onSurfaceVariant }]}>
          {helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 2,
  },
  input: {
    fontSize: 15,
  },
  outline: {
    borderRadius: 12,
  },
  errorText: {
    paddingHorizontal: 4,
  },
  helper: {
    paddingHorizontal: 14,
    paddingTop: 4,
    lineHeight: 16,
    opacity: 0.8,
  },
});

export default FormField;
