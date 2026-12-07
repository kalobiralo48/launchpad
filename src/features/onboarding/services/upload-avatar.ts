"use server";

import { z } from "zod";

import {
  createProtectedAction,
  type AuthenticatedContext,
} from "@/features/auth/services/action";
import { uploadImageToCloudinary } from "@/shared/lib/cloudinary";

const uploadAvatarSchema = z.object({
  fileDataUri: z
    .string()
    .min(1, "File data is required")
    .refine(
      (val) =>
        val.startsWith("data:image/jpeg;") ||
        val.startsWith("data:image/png;") ||
        val.startsWith("data:image/webp;"),
      {
        message: "Only JPG, PNG, or WEBP images are supported",
      },
    ),
});

export type UploadAvatarInput = z.infer<typeof uploadAvatarSchema>;

export const uploadOnboardingAvatarAction = createProtectedAction({
  schema: uploadAvatarSchema,
  handler: async ({
    input,
  }: {
    input: UploadAvatarInput;
    ctx: AuthenticatedContext;
  }) => {
    return uploadImageToCloudinary(input.fileDataUri, "starter-kit-avatars");
  },
});
