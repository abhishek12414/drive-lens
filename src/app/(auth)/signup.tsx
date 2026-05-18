import React, { useState } from "react";
import { StyleSheet, View, KeyboardAvoidingView, Platform } from "react-native";
import { Text, useTheme, type MD3Theme } from "react-native-paper";
import { Formik } from "formik";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import FormField from "@/components/form/formField";
import SubmitButton from "@/components/form/submitButton";
import {
  signupFormInitialValues,
  signupValidationSchema,
  type SignupFormInterface,
} from "@/helpers/validation/auth";
import { useAuth } from "@/context/AuthContext";
import { appName } from "@/constants";

export default function SignupScreen() {
  const theme = useTheme<MD3Theme>();
  const { signup } = useAuth();
  const [error, setError] = useState("");

  const handleSignup = async (values: SignupFormInterface) => {
    try {
      setError("");
      await signup(values.email, values.password);
    } catch (err: any) {
      const code = err?.code;
      if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists");
      } else if (code === "auth/weak-password") {
        setError("Password is too weak");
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
              Create your account
            </Text>
          </View>

          <Formik
            initialValues={signupFormInitialValues}
            validationSchema={signupValidationSchema}
            onSubmit={handleSignup}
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
                  placeholder="Create a password"
                  secureTextEntry
                />
                <FormField
                  name="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm your password"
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

                <SubmitButton title="Sign Up" />
              </View>
            )}
          </Formik>

          <View style={styles.footer}>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.onSurfaceVariant }}
            >
              Already have an account?{" "}
              <Text
                style={[styles.link, { color: theme.colors.primary }]}
                onPress={() => router.back()}
              >
                Login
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