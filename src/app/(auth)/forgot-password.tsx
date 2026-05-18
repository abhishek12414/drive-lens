import React, { useState } from "react";
import { StyleSheet, View, KeyboardAvoidingView, Platform } from "react-native";
import { Text, useTheme, type MD3Theme } from "react-native-paper";
import { Formik } from "formik";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import FormField from "@/components/form/formField";
import SubmitButton from "@/components/form/submitButton";
import {
  forgotPasswordInitialValues,
  forgotPasswordValidationSchema,
  type ForgotPasswordFormInterface,
} from "@/helpers/validation/auth";
import { useAuth } from "@/context/AuthContext";

export default function ForgotPasswordScreen() {
  const theme = useTheme<MD3Theme>();
  const { resetPassword } = useAuth();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleReset = async (values: ForgotPasswordFormInterface) => {
    try {
      setError("");
      setSuccess(false);
      await resetPassword(values.email);
      setSuccess(true);
    } catch (err: any) {
      const code = err?.code;
      if (code === "auth/user-not-found") {
        setError("No account found with this email");
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text
              variant="headlineLarge"
              style={[styles.title, { color: theme.colors.primary }]}
            >
              Reset Password
            </Text>
            <Text
              variant="bodyMedium"
              style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
            >
              Enter your email and we'll send you a link to reset your password
            </Text>
          </View>

          {success ? (
            <View style={styles.successContainer}>
              <Text
                variant="bodyLarge"
                style={[styles.success, { color: theme.colors.primary }]}
              >
                Password reset email sent! Check your inbox.
              </Text>
              <Text
                variant="bodyMedium"
                style={[styles.link, { color: theme.colors.primary }]}
                onPress={() => router.back()}
              >
                Back to Login
              </Text>
            </View>
          ) : (
            <>
              <Formik
                initialValues={forgotPasswordInitialValues}
                validationSchema={forgotPasswordValidationSchema}
                onSubmit={handleReset}
              >
                {() => (
                  <View style={styles.form}>
                    <FormField
                      name="email"
                      label="Email"
                      placeholder="Enter your email"
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />

                    {error !== "" && (
                      <Text
                        variant="bodySmall"
                        style={[styles.error, { color: theme.colors.error }]}
                      >
                        {error}
                      </Text>
                    )}

                    <SubmitButton title="Send Reset Link" />
                  </View>
                )}
              </Formik>

              <View style={styles.footer}>
                <Text
                  variant="bodyMedium"
                  style={[styles.link, { color: theme.colors.primary }]}
                  onPress={() => router.back()}
                >
                  Back to Login
                </Text>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 32,
  },
  header: {
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontWeight: "700",
  },
  subtitle: {
    textAlign: "center",
    paddingHorizontal: 16,
  },
  form: {
    gap: 8,
  },
  error: {
    textAlign: "center",
  },
  successContainer: {
    alignItems: "center",
    gap: 16,
  },
  success: {
    textAlign: "center",
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
    gap: 12,
  },
  link: {
    fontWeight: "600",
  },
});