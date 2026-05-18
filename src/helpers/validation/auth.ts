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
  password: "",
  confirmPassword: "",
};

export const signupValidationSchema = yup.object({
  email: validateField(ValidationType.EMAIL),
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
