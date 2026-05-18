import * as yup from "yup";
import { validateField, ValidationType } from "./formValidation";

export interface LoginFormInterface {
  email: string;
  password: string;
}

export const loginFormInitialValues: LoginFormInterface = {
  email: "",
  password: "",
};

export const loginValidationSchema = yup.object({
  email: validateField(ValidationType.EMAIL),
  password: validateField(ValidationType.STRING),
});

export type SignupFormInterface = yup.InferType<typeof signupValidationSchema>;
export const signupFormInitialValues: SignupFormInterface = {
  email: "",
  nickName: "",
  age: "",
  gender: "",
  password: "",
  confirmPassword: "",
};

export const signupValidationSchema = yup.object({
  email: validateField(ValidationType.EMAIL),
  nickName: yup
    .string()
    .min(3, "Minimum 3 characters")
    .max(20, "Maximum 20 characters")
    .required("This is a required field"),
  age: yup
    .string()
    .required("This is a required field")
    .test("valid-age", "Enter a valid age (18-99)", (val) => {
      if (!val) return false;
      const n = Number(val);
      return Number.isInteger(n) && n >= 18 && n <= 99;
    }),
  gender: yup.string().required("Please select your gender"),
  password: validateField(ValidationType.PASSWORD),
  confirmPassword: validateField(ValidationType.RETYPED_PASSWORD),
});

export interface ForgotPasswordFormInterface {
  email: string;
}

export const forgotPasswordInitialValues: ForgotPasswordFormInterface = {
  email: "",
};

export const forgotPasswordValidationSchema = yup.object({
  email: validateField(ValidationType.EMAIL),
});
