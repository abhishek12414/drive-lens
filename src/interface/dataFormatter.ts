export interface OptionInterface {
  label: string;
  value: string | number;
}

export interface CustomOptionInterface<T> {
  label: string;
  value: T;
}
