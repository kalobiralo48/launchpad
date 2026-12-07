export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const ALLOWED_AVATAR_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
    return "Please select a JPG, PNG, or WEBP image.";
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return "Image must be 5MB or smaller.";
  }

  return null;
}

export async function readFileAsDataUri(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (): void => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read image file."));
      }
    };
    reader.onerror = (): void => {
      reject(new Error("Error reading image file."));
    };
    reader.readAsDataURL(file);
  });
}
