import "server-only";

// Logs the real error on the server and returns the text the user sees
export function actionError(error: unknown, message: string) {
  console.error(message, error);
  return message;
}
