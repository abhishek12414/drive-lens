import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { TextInput, HelperText, useTheme } from "react-native-paper";
import { useField } from "formik";
import type { MD3Theme } from "react-native-paper";

interface FormFieldProps {
  name: string;
  label: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  multiline?: boolean;
  numberOfLines?: number;
  disabled?: boolean;
  left?: React.ReactNode;
}

const FormField: React.FC<FormFieldProps> = ({
  name,
  label,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "none",
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  left,
}) => {
  const [field, meta, helpers] = useField(name);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const theme = useTheme<MD3Theme>();
  const hasError = meta.touched && !!meta.error;

  return (
    <View style={styles.container}>
      <TextInput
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
        multiline={multiline}
        numberOfLines={numberOfLines}
        disabled={disabled}
        left={left}
        right={
          secureTextEntry ? (
            <TextInput.Icon
              icon={passwordVisible ? "eye-off" : "eye"}
              onPress={() => setPasswordVisible(!passwordVisible)}
              color={theme.colors.onSurfaceVariant}
            />
          ) : undefined
        }
        outlineStyle={styles.outline}
      />
      {hasError && (
        <HelperText type="error" visible={hasError}>
          {meta.error}
        </HelperText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 4,
  },
  outline: {
    borderRadius: 12,
  },
});

export default FormField;
