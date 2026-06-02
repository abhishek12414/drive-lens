import React, { useState } from "react";
import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  StatusBar,
} from "react-native";
import { Text, useTheme, type MD3Theme } from "react-native-paper";
import { Formik } from "formik";
import { router } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import AuthHeader from "@/components/AuthHeader";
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
      await resetPassword(values.email.trim());
      setSuccess(true);
    } catch (err: any) {
      const code: string = err?.code ?? "";
      if (code === "auth/user-not-found") {
        setError("No account found with this email");
      } else if (code === "auth/network-request-failed") {
        setError("No internet connection. Check your network.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else {
        setError(err?.message ?? "Something went wrong. Please try again.");
      }
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <AuthHeader subtitle="Reset your password" compact />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {success ? (
            <View style={styles.successCard}>
              <View
                style={[
                  styles.successIcon,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <MaterialCommunityIcons
                  name="email-check-outline"
                  size={48}
                  color={theme.colors.primary}
                />
              </View>
              <Text
                variant="titleMedium"
                style={[styles.successTitle, { color: theme.colors.onSurface }]}
              >
                Check your inbox
              </Text>
              <Text
                variant="bodyMedium"
                style={[styles.successBody, { color: theme.colors.onSurfaceVariant }]}
              >
                We've sent a password reset link to your email. Please check
                your inbox and follow the instructions.
              </Text>
              <Pressable
                onPress={() => router.back()}
                style={[
                  styles.backButton,
                  { backgroundColor: theme.colors.primary },
                ]}
              >
                <Text variant="labelLarge" style={styles.backButtonText}>
                  Back to Login
                </Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text
                variant="titleLarge"
                style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
              >
                Forgot Password?
              </Text>
              <Text
                variant="bodyMedium"
                style={[styles.description, { color: theme.colors.onSurfaceVariant }]}
              >
                Enter the email address associated with your account and we'll
                send you a link to reset your password.
              </Text>

              <Formik
                initialValues={forgotPasswordInitialValues}
                validationSchema={forgotPasswordValidationSchema}
                onSubmit={handleReset}
              >
                {({ handleSubmit }) => (
                  <View style={styles.form}>
                    <FormField
                      name="email"
                      label="Email"
                      placeholder="Enter your email"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      leftIcon="email-outline"
                      returnKeyType="go"
                      onSubmitEditing={() => handleSubmit()}
                    />

                    {error !== "" && (
                      <View
                        style={[
                          styles.errorBox,
                          { backgroundColor: theme.colors.errorContainer },
                        ]}
                      >
                        <Text
                          variant="bodySmall"
                          style={[styles.errorText, { color: theme.colors.error }]}
                        >
                          {error}
                        </Text>
                      </View>
                    )}

                    <SubmitButton title="Send Reset Link" icon="email-fast-outline" />
                  </View>
                )}
              </Formik>

              {/* Footer */}
              <Pressable onPress={() => router.back()} style={styles.footer}>
                <MaterialCommunityIcons
                  name="arrow-left"
                  size={18}
                  color={theme.colors.primary}
                />
                <Text
                  variant="bodyMedium"
                  style={[styles.linkText, { color: theme.colors.primary }]}
                >
                  Back to Login
                </Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 16,
  },
  sectionTitle: {
    fontWeight: "700",
  },
  description: {
    lineHeight: 22,
  },
  form: {
    gap: 6,
    marginTop: 4,
  },
  errorBox: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 4,
  },
  errorText: {
    textAlign: "center",
    fontWeight: "500",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  linkText: {
    fontWeight: "700",
  },
  /* Success state */
  successCard: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 16,
  },
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  successTitle: {
    fontWeight: "700",
  },
  successBody: {
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  backButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 12,
  },
  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});