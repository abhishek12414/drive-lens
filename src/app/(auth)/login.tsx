import React, { useRef, useState } from "react";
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

import AuthHeader from "@/components/AuthHeader";
import FormField from "@/components/form/formField";
import SubmitButton from "@/components/form/submitButton";
import {
  loginFormInitialValues,
  loginValidationSchema,
  type LoginFormInterface,
} from "@/helpers/validation/auth";
import { useAuth } from "@/context/AuthContext";

export default function LoginScreen() {
  const theme = useTheme<MD3Theme>();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const passwordRef = useRef<any>(null);

  const handleLogin = async (values: LoginFormInterface) => {
    try {
      setError("");
      await login(values.email.trim(), values.password);
    } catch (err: any) {
      const code: string = err?.code ?? "";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found"
      ) {
        setError("Invalid email or password");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else if (code === "auth/network-request-failed") {
        setError("No internet connection. Check your network.");
      } else {
        setError(err?.message ?? "Something went wrong. Please try again.");
      }
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <AuthHeader subtitle="Sign in to continue" />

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
          <Text
            variant="titleLarge"
            style={[styles.sectionTitle, { color: theme.colors.onSurface }]}
          >
            Welcome back
          </Text>

          <Formik
            initialValues={loginFormInitialValues}
            validationSchema={loginValidationSchema}
            onSubmit={handleLogin}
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
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
                <FormField
                  name="password"
                  label="Password"
                  placeholder="Enter your password"
                  secureTextEntry
                  autoComplete="password"
                  leftIcon="lock-outline"
                  returnKeyType="go"
                  onSubmitEditing={() => handleSubmit()}
                  inputRef={passwordRef}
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

                <SubmitButton title="Sign In" icon="login" />

                <Pressable
                  onPress={() => router.push("/(auth)/forgot-password")}
                  style={styles.forgotRow}
                >
                  <Text
                    variant="bodyMedium"
                    style={[styles.forgotText, { color: theme.colors.primary }]}
                  >
                    Forgot Password?
                  </Text>
                </Pressable>
              </View>
            )}
          </Formik>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]}
            />
            <Text
              variant="labelMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              OR
            </Text>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.outline }]}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Don't have an account?{" "}
            </Text>
            <Pressable onPress={() => router.push("/(auth)/signup")}>
              <Text
                variant="bodyMedium"
                style={[styles.linkText, { color: theme.colors.primary }]}
              >
                Sign Up
              </Text>
            </Pressable>
          </View>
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
    gap: 20,
  },
  sectionTitle: {
    fontWeight: "700",
    marginBottom: 4,
  },
  form: {
    gap: 6,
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
  forgotRow: {
    alignSelf: "flex-end",
    marginTop: 4,
  },
  forgotText: {
    fontWeight: "600",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  linkText: {
    fontWeight: "700",
  },
});