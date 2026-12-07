import { uploadBlogMediaAction } from "@/features/blog/services/upload-media";

export async function uploadProfileMedia(file: File): Promise<string> {
  const reader = new FileReader();
  const dataUri = await new Promise<string>((resolve, reject) => {
    reader.onload = (): void => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Failed to read image file"));
      }
    };
    reader.onerror = (): void => {
      reject(new Error("Error reading image file"));
    };
    reader.readAsDataURL(file);
  });

  const res = await uploadBlogMediaAction({ fileDataUri: dataUri });
  if (res.success) {
    return res.data.url;
  }
  throw new Error(res.error);
}
