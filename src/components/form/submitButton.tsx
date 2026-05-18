import React from "react";
import { StyleSheet } from "react-native";
import { Button } from "react-native-paper";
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
  const isLoading = externalLoading ?? isSubmitting;
  const isDisabled = externalDisabled ?? (!isValid || isSubmitting);

  return (
    <Button
      mode={mode}
      onPress={() => handleSubmit()}
      loading={isLoading}
      disabled={isDisabled}
      icon={icon}
      style={styles.button}
      contentStyle={styles.content}
      labelStyle={styles.label}
    >
      {title}
    </Button>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    marginTop: 8,
  },
  content: {
    paddingVertical: 6,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
  },
});

export default SubmitButton;
