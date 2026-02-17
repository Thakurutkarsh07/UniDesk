export const success = (data) => ({
  success: true,
  data,
});

export const failure = (message) => ({
  success: false,
  message,
});
