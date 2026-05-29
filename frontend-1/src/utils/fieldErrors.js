export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!errors || typeof errors !== "object") {
    return {};
  }
  return errors;
}

export function fieldError(errors, name) {
  return errors?.[name] || "";
}
