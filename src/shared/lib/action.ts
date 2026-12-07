import { z } from "zod";

import {
  ActionError,
  actionError,
  actionSuccess,
  type ActionResult,
} from "../types/action";

export interface ActionContextParams<TInput, TCtx> {
  input: TInput;
  ctx: TCtx;
}

export type ActionFn<TInput, TOutput> = (
  input?: TInput,
) => Promise<ActionResult<TOutput>>;

export interface CreateActionConfigWithSchema<
  TSchema extends z.ZodType,
  TOutput,
  TCtx = void,
> {
  schema: TSchema;
  context?: () => Promise<TCtx> | TCtx;
  handler: (
    params: ActionContextParams<z.infer<TSchema>, TCtx>,
  ) => Promise<TOutput>;
}

export interface CreateActionConfigWithoutSchema<TOutput, TCtx = void> {
  schema?: never;
  context?: () => Promise<TCtx> | TCtx;
  handler: (params: ActionContextParams<void, TCtx>) => Promise<TOutput>;
}

export interface CreateActionConfigExplicit<TInput, TOutput, TCtx = void> {
  schema?: z.ZodType;
  context?: () => Promise<TCtx> | TCtx;
  handler: (params: ActionContextParams<TInput, TCtx>) => Promise<TOutput>;
}

function formatZodIssues(
  issues: z.ZodError["issues"],
): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of issues) {
    const field = issue.path.join(".") || "_form";
    const existing = fieldErrors[field];
    if (Array.isArray(existing)) {
      existing.push(issue.message);
    } else {
      fieldErrors[field] = [issue.message];
    }
  }
  return fieldErrors;
}

function isActionResult<T>(val: unknown): val is ActionResult<T> {
  return (
    val !== null &&
    typeof val === "object" &&
    "success" in val &&
    typeof val.success === "boolean"
  );
}

export function createAction<
  TSchema extends z.ZodType,
  TOutput = void,
  TCtx = void,
>(
  config: CreateActionConfigWithSchema<TSchema, TOutput, TCtx>,
): ActionFn<z.infer<TSchema>, TOutput>;

export function createAction<TOutput = void, TCtx = void>(
  config: CreateActionConfigWithoutSchema<TOutput, TCtx>,
): ActionFn<void, TOutput>;

export function createAction<TInput, TOutput = void, TCtx = void>(
  config: CreateActionConfigExplicit<TInput, TOutput, TCtx>,
): ActionFn<TInput, TOutput>;

/**
 * Creates a type-safe server action with optional Zod schema validation,
 * context injection, and structured error boundary.
 */
export function createAction<TInput = void, TOutput = void, TCtx = void>(
  config: CreateActionConfigExplicit<TInput, TOutput, TCtx>,
): ActionFn<TInput, TOutput> {
  return async (rawInput?: TInput): Promise<ActionResult<TOutput>> => {
    try {
      let parsedInput = rawInput;

      if (config.schema) {
        const parseResult = config.schema.safeParse(rawInput);
        if (!parseResult.success) {
          const fieldErrors = formatZodIssues(parseResult.error.issues);
          const firstError =
            parseResult.error.issues[0]?.message ?? "Invalid input parameters";
          return actionError(firstError, fieldErrors);
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Validated against schema
        parsedInput = parseResult.data as TInput;
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Generic fallback when context provider is omitted
      let ctx = undefined as TCtx;
      if (config.context) {
        ctx = await config.context();
      }

      const result = await config.handler({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Validated against schema when provided
        input: parsedInput as TInput,
        ctx,
      });

      if (isActionResult<TOutput>(result)) {
        return result;
      }

      return actionSuccess(result);
    } catch (err) {
      if (err instanceof ActionError) {
        return actionError(err.message, err.fieldErrors);
      }
      if (err instanceof z.ZodError) {
        return actionError("Validation failed", formatZodIssues(err.issues));
      }
      if (err instanceof Error) {
        return actionError(err.message);
      }
      return actionError("An unexpected server error occurred.");
    }
  };
}
