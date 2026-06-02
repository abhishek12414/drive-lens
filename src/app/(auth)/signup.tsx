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
import {
  Text,
  SegmentedButtons,
  useTheme,
  type MD3Theme,
} from "react-native-paper";
import { Formik, useFormikContext } from "formik";
import { router } from "expo-router";

import AuthHeader from "@/components/AuthHeader";
import FormField from "@/components/form/formField";
import SubmitButton from "@/components/form/submitButton";
import {
  signupFormInitialValues,
  signupValidationSchema,
  type SignupFormInterface,
} from "@/helpers/validation/auth";
import { useAuth } from "@/context/AuthContext";

/* ── Gender Picker (needs Formik context) ── */
function GenderPicker() {
  const { values, setFieldValue, touched, errors } =
    useFormikContext<SignupFormInterface>();
  const theme = useTheme<MD3Theme>();
  const hasError = touched.gender && !!errors.gender;

  return (
    <View style={genderStyles.container}>
      <Text
        variant="labelLarge"
        style={[genderStyles.label, { color: theme.colors.onSurface }]}
      >
        Gender
      </Text>
      <SegmentedButtons
        value={values.gender}
        onValueChange={(val) => setFieldValue("gender", val)}
        buttons={[
          { value: "male", label: "Male", icon: "gender-male" },
          { value: "female", label: "Female", icon: "gender-female" },
          { value: "other", label: "Other", icon: "gender-non-binary" },
        ]}
        style={genderStyles.buttons}
      />
      {hasError && (
        <Text
          variant="labelSmall"
          style={[genderStyles.error, { color: theme.colors.error }]}
        >
          {errors.gender}
        </Text>
      )}
    </View>
  );
}

const genderStyles = StyleSheet.create({
  container: { gap: 8, marginBottom: 2 },
  label: { fontWeight: "600", paddingLeft: 4 },
  buttons: { borderRadius: 12 },
  error: { paddingLeft: 14, marginTop: 2 },
});

/* ── Main Signup Screen ── */
export default function SignupScreen() {
  const theme = useTheme<MD3Theme>();
  const { signup } = useAuth();
  const [error, setError] = useState("");

  const emailRef = useRef<any>(null);
  const ageRef = useRef<any>(null);
  const passwordRef = useRef<any>(null);
  const confirmRef = useRef<any>(null);

  const handleSignup = async (values: SignupFormInterface) => {
    try {
      setError("");
      await signup({
        email: values.email.trim(),
        password: values.password,
        nickName: values.nickName.trim(),
        age: Number(values.age),
        gender: values.gender,
      });
    } catch (err: any) {
      const code: string = err?.code ?? "";
      if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists");
      } else if (code === "auth/weak-password") {
        setError("Password is too weak");
      } else if (code === "auth/operation-not-allowed") {
        setError("Email/password sign-up is not enabled. Contact support.");
      } else if (
        code === "auth/network-request-failed" ||
        code === "unavailable"
      ) {
        setError("No internet connection. Check your network.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Please try again later.");
      } else if (code === "permission-denied") {
        setError("Unable to create profile. Please try again.");
      } else {
        setError(err?.message ?? "Something went wrong. Please try again.");
      }
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <AuthHeader subtitle="Create your account" compact />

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
            Registration
          </Text>

          <Formik
            initialValues={signupFormInitialValues}
            validationSchema={signupValidationSchema}
            onSubmit={handleSignup}
          >
            {({ handleSubmit }) => (
              <View style={styles.form}>
                {/* Nick Name */}
                <FormField
                  name="nickName"
                  label="Nick Name"
                  placeholder="Choose a nick name"
                  leftIcon="account-outline"
                  autoCapitalize="words"
                  helperText="Do NOT use your actual name for privacy — this will be visible to other users."
                  returnKeyType="next"
                  onSubmitEditing={() => emailRef.current?.focus()}
                />

                {/* Email */}
                <FormField
                  name="email"
                  label="Email"
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  leftIcon="email-outline"
                  helperText="Your email will NOT be shared or displayed to other users."
                  returnKeyType="next"
                  onSubmitEditing={() => ageRef.current?.focus()}
                  inputRef={emailRef}
                />

                {/* Age */}
                <FormField
                  name="age"
                  label="Age"
                  placeholder="Your age"
                  keyboardType="numeric"
                  leftIcon="calendar-account-outline"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  inputRef={ageRef}
                />

                {/* Gender */}
                <GenderPicker />

                {/* Password */}
                <FormField
                  name="password"
                  label="Password"
                  placeholder="Create a strong password"
                  secureTextEntry
                  autoComplete="new-password"
                  leftIcon="lock-outline"
                  returnKeyType="next"
                  onSubmitEditing={() => confirmRef.current?.focus()}
                  inputRef={passwordRef}
                />

                {/* Confirm Password */}
                <FormField
                  name="confirmPassword"
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  secureTextEntry
                  leftIcon="lock-check-outline"
                  returnKeyType="go"
                  onSubmitEditing={() => handleSubmit()}
                  inputRef={confirmRef}
                />

                {/* Server error */}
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

                <SubmitButton title="Sign Up" icon="account-plus-outline" />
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
              Already have an account?{" "}
            </Text>
            <Pressable onPress={() => router.back()}>
              <Text
                variant="bodyMedium"
                style={[styles.linkText, { color: theme.colors.primary }]}
              >
                Log In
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
    paddingTop: 24,
    paddingBottom: 40,
    gap: 16,
  },
  sectionTitle: {
    fontWeight: "700",
    marginBottom: 2,
  },
  form: {
    gap: 4,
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
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginVertical: 2,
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