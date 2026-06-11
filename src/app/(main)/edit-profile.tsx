import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import {
  Appbar,
  Avatar,
  Text,
  TextInput,
  Button,
  SegmentedButtons,
  Snackbar,
  useTheme,
  type MD3Theme,
} from "react-native-paper";

import { router } from "expo-router";
import { Formik } from "formik";
import * as yup from "yup";

import { getUserProfile, updateUserProfile } from "@/api/users";
import { useAuth } from "@/context/AuthContext";

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
];

const editProfileSchema = yup.object().shape({
  displayName: yup.string().required("Display name is required"),
  nickName: yup.string().required("Nickname is required"),
  age: yup
    .number()
    .typeError("Age must be a number")
    .integer("Age must be a whole number")
    .min(16, "Must be at least 16")
    .max(120, "Invalid age")
    .required("Age is required"),
  gender: yup
    .string()
    .oneOf(["male", "female", "other"], "Select a gender")
    .required("Gender is required"),
  vehiclePlate: yup.string(),
});

interface ProfileFormValues {
  displayName: string;
  nickName: string;
  age: string;
  gender: string;
  vehiclePlate: string;
}

export default function EditProfileScreen() {
  const theme = useTheme<MD3Theme>();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [initialValues, setInitialValues] = useState<ProfileFormValues>({
    displayName: "",
    nickName: "",
    age: "",
    gender: "",
    vehiclePlate: "",
  });
  const [snackbar, setSnackbar] = useState({ visible: false, message: "" });

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid)
      .then((profile) => {
        if (profile) {
          setInitialValues({
            displayName: profile.displayName || "",
            nickName: profile.nickName || "",
            age: profile.age ? String(profile.age) : "",
            gender: profile.gender || "",
            vehiclePlate: profile.vehiclePlate || "",
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleSubmit = async (values: ProfileFormValues) => {
    if (!user) return;
    try {
      await updateUserProfile(user.uid, {
        displayName: values.displayName.trim(),
        nickName: values.nickName.trim(),
        age: Number(values.age),
        gender: values.gender as "male" | "female" | "other",
        vehiclePlate: values.vehiclePlate.trim().toUpperCase(),
      });
      setSnackbar({ visible: true, message: "Profile updated" });
      setTimeout(() => router.back(), 600);
    } catch {
      setSnackbar({ visible: true, message: "Failed to save profile" });
    }
  };

  const initials = (initialValues.displayName || initialValues.nickName || user?.email || "?")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  if (loading) return null;

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <StatusBar
        barStyle={theme.dark ? "light-content" : "dark-content"}
        backgroundColor={theme.colors.background}
      />

      <Appbar.Header
        style={{ backgroundColor: theme.colors.background }}
        statusBarHeight={0}
        elevated={false}
      >
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Edit Profile" titleStyle={styles.headerTitle} />
      </Appbar.Header>

      <Formik
        initialValues={initialValues}
        validationSchema={editProfileSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({
          handleChange,
          handleBlur,
          handleSubmit: formikSubmit,
          setFieldValue,
          values,
          errors,
          touched,
          isSubmitting,
        }) => (
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Avatar */}
              <View style={styles.avatarContainer}>
                <Avatar.Text
                  size={88}
                  label={initials}
                  style={{ backgroundColor: theme.colors.primary }}
                />
              </View>

              {/* Email (read-only) */}
              <TextInput
                label="Email"
                value={user?.email || ""}
                mode="outlined"
                disabled
                outlineStyle={styles.inputOutline}
              />

              {/* Display Name */}
              <TextInput
                label="Display Name"
                value={values.displayName}
                onChangeText={handleChange("displayName")}
                onBlur={handleBlur("displayName")}
                mode="outlined"
                outlineStyle={styles.inputOutline}
                error={!!(touched.displayName && errors.displayName)}
              />
              {touched.displayName && errors.displayName && (
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.error }}
                >
                  {errors.displayName}
                </Text>
              )}

              {/* Nickname */}
              <TextInput
                label="Nickname"
                value={values.nickName}
                onChangeText={handleChange("nickName")}
                onBlur={handleBlur("nickName")}
                mode="outlined"
                outlineStyle={styles.inputOutline}
                error={!!(touched.nickName && errors.nickName)}
              />
              {touched.nickName && errors.nickName && (
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.error }}
                >
                  {errors.nickName}
                </Text>
              )}

              {/* Age */}
              <TextInput
                label="Age"
                value={values.age}
                onChangeText={handleChange("age")}
                onBlur={handleBlur("age")}
                mode="outlined"
                keyboardType="number-pad"
                outlineStyle={styles.inputOutline}
                error={!!(touched.age && errors.age)}
              />
              {touched.age && errors.age && (
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.error }}
                >
                  {errors.age}
                </Text>
              )}

              {/* Gender */}
              <View style={styles.genderSection}>
                <Text
                  variant="titleSmall"
                  style={[styles.genderLabel, { color: theme.colors.onSurface }]}
                >
                  Gender
                </Text>
                <SegmentedButtons
                  value={values.gender}
                  onValueChange={(value) => setFieldValue("gender", value)}
                  buttons={GENDER_OPTIONS}
                />
                {touched.gender && errors.gender && (
                  <Text
                    variant="bodySmall"
                    style={{ color: theme.colors.error }}
                  >
                    {errors.gender}
                  </Text>
                )}
              </View>

              {/* Vehicle Plate */}
              <TextInput
                label="Vehicle Registration Plate"
                value={values.vehiclePlate}
                onChangeText={handleChange("vehiclePlate")}
                onBlur={handleBlur("vehiclePlate")}
                mode="outlined"
                autoCapitalize="characters"
                placeholder="e.g. KCQ 820J"
                outlineStyle={styles.inputOutline}
              />

              {/* Save Button */}
              <Button
                mode="contained"
                onPress={() => formikSubmit()}
                loading={isSubmitting}
                disabled={isSubmitting}
                style={styles.saveButton}
                contentStyle={styles.saveButtonContent}
                labelStyle={styles.saveButtonLabel}
              >
                Save Changes
              </Button>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </Formik>

      <Snackbar
        visible={snackbar.visible}
        onDismiss={() => setSnackbar({ visible: false, message: "" })}
        duration={2000}
      >
        {snackbar.message}
      </Snackbar>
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
  headerTitle: {
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 14,
  },
  avatarContainer: {
    alignItems: "center",
    paddingVertical: 16,
  },
  inputOutline: {
    borderRadius: 12,
  },
  genderSection: {
    gap: 8,
  },
  genderLabel: {
    fontWeight: "600",
  },
  saveButton: {
    borderRadius: 14,
    marginTop: 8,
  },
  saveButtonContent: {
    paddingVertical: 8,
  },
  saveButtonLabel: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});