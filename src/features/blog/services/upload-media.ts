"use server";

import { z } from "zod";

import {
  createProtectedAction,
  type AuthenticatedContext,
} from "@/features/auth/services/action";
import { uploadImageToCloudinary } from "@/shared/lib/cloudinary";

const uploadMediaSchema = z.object({
  fileDataUri: z
    .string()
    .min(1, "File data is required")
    .refine((val) => val.startsWith("data:image/"), {
      message: "Only image files (JPEG, PNG, WebP, AVIF) are supported",
    }),
});

export type UploadMediaInput = z.infer<typeof uploadMediaSchema>;

export const uploadBlogMediaAction = createProtectedAction({
  schema: uploadMediaSchema,
  handler: async ({
    input,
  }: {
    input: UploadMediaInput;
    ctx: AuthenticatedContext;
  }) => {
    return uploadImageToCloudinary(input.fileDataUri, "starter-kit-blogs");
  },
});
