import React, { useState } from "react";
import { StyleSheet, View, KeyboardAvoidingView, Platform } from "react-native";
import { Text, useTheme, type MD3Theme } from "react-native-paper";
import { Formik } from "formik";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import FormField from "@/components/form/formField";
import SubmitButton from "@/components/form/submitButton";
import {
  loginFormInitialValues,
  loginValidationSchema,
  type LoginFormInterface,
} from "@/helpers/validation/auth";
import { useAuth } from "@/context/AuthContext";
import { appName } from "@/constants";

export default function LoginScreen() {
  const theme = useTheme<MD3Theme>();
  const { login } = useAuth();
  const [error, setError] = useState("");

  const handleLogin = async (values: LoginFormInterface) => {
    try {
      setError("");
      await login(values.email, values.password);
    } catch (err: any) {
      const code = err?.code;
      if (code === "auth/invalid-credential" || code === "auth/user-not-found") {
        setError("Invalid email or password");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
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
              {appName}
            </Text>
            <Text
              variant="bodyLarge"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Sign in to continue
            </Text>
          </View>

          <Formik
            initialValues={loginFormInitialValues}
            validationSchema={loginValidationSchema}
            onSubmit={handleLogin}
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
                <FormField
                  name="password"
                  label="Password"
                  placeholder="Enter your password"
                  secureTextEntry
                />

                {error !== "" && (
                  <Text
                    variant="bodySmall"
                    style={[styles.error, { color: theme.colors.error }]}
                  >
                    {error}
                  </Text>
                )}

                <SubmitButton title="Login" />
              </View>
            )}
          </Formik>

          <View style={styles.footer}>
            <Text
              variant="bodyMedium"
              style={styles.link}
              onPress={() => router.push("/(auth)/forgot-password")}
            >
              Forgot Password?
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Don't have an account?{" "}
              <Text
                style={[styles.link, { color: theme.colors.primary }]}
                onPress={() => router.push("/(auth)/signup")}
              >
                Sign Up
              </Text>
            </Text>
          </View>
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
  form: {
    gap: 8,
  },
  error: {
    textAlign: "center",
  },
  footer: {
    alignItems: "center",
    gap: 12,
  },
  link: {
    fontWeight: "600",
  },
});