import React from "react";
import { StyleSheet } from "react-native";
import { Button, useTheme, type MD3Theme } from "react-native-paper";
import { useFormikContext } from "formik";

interface SubmitButtonProps {
  title: string;
  loading?: boolean;
  disabled?: boolean;
  mode?: "contained" | "outlined" | "text" | "elevated" | "contained-tonal";
  icon?: string;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({
  title,
  loading: externalLoading,
  disabled: externalDisabled,
  mode = "contained",
  icon,
}) => {
  const { handleSubmit, isSubmitting, isValid } = useFormikContext();
  const theme = useTheme<MD3Theme>();
  const isLoading = externalLoading ?? isSubmitting;
  const isDisabled = externalDisabled ?? (!isValid || isSubmitting);

  return (
    <Button
      mode={mode}
      onPress={() => handleSubmit()}
      loading={isLoading}
      disabled={isDisabled}
      icon={icon}
      style={[styles.button, { elevation: 3 }]}
      contentStyle={styles.content}
      labelStyle={styles.label}
    >
      {title}
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 14,
    marginTop: 12,
  },
  content: {
    paddingVertical: 8,
  },
  label: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});

export default SubmitButton;
