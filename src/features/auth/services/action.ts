import type { z } from "zod";

import { createAction, type ActionFn } from "@/shared/lib/action";
import { ActionError } from "@/shared/types/action";

import type { Session, User } from "../types/auth";

import { getSession } from "./session";

export interface AuthenticatedContext {
  user: User;
  session: Session;
}

export function createProtectedAction<
  TSchema extends z.ZodType,
  TOutput = void,
>(config: {
  schema: TSchema;
  handler: (params: {
    input: z.infer<TSchema>;
    ctx: AuthenticatedContext;
  }) => Promise<TOutput>;
}): ActionFn<z.infer<TSchema>, TOutput>;

export function createProtectedAction<TOutput = void>(config: {
  schema?: never;
  handler: (params: {
    input: void;
    ctx: AuthenticatedContext;
  }) => Promise<TOutput>;
}): ActionFn<void, TOutput>;

export function createProtectedAction<TInput, TOutput = void>(config: {
  schema?: z.ZodType;
  handler: (params: {
    input: TInput;
    ctx: AuthenticatedContext;
  }) => Promise<TOutput>;
}): ActionFn<TInput, TOutput>;

/**
 * Creates an authenticated server action that guarantees an active user session,
 * injecting verified `user` and `session` into the handler context.
 */
export function createProtectedAction<TInput = void, TOutput = void>(config: {
  schema?: z.ZodType;
  handler: (params: {
    input: TInput;
    ctx: AuthenticatedContext;
  }) => Promise<TOutput>;
}): ActionFn<TInput, TOutput> {
  return createAction<TInput, TOutput, AuthenticatedContext>({
    schema: config.schema,
    context: async () => {
      const sessionData = await getSession();
      if (!sessionData?.user) {
        throw new ActionError("Authentication required.");
      }
      return {
        user: sessionData.user,
        session: sessionData.session,
      };
    },
    handler: config.handler,
  });
}
