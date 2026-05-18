import type { ActionTypes } from "@/interface";
import { useState } from "react";

interface defaultStateInterface<T> {
  title: string;
  content: string;
  data: T;
  disabled: boolean;
  loading: boolean;
  action: ActionTypes | "";
}

export const useModalObj = <T = unknown>() => {
  const defaultState: defaultStateInterface<T | null> = {
    title: "",
    content: "",
    data: null,
    disabled: false,
    loading: false,
    action: "",
  };

  const [modalObject, setModalObject] =
    useState<defaultStateInterface<T | null>>(defaultState);

  const onResetModalObj = () => {
    setModalObject(defaultState);
  };

  return { modalObject, setModalObject, onResetModalObj };
};
