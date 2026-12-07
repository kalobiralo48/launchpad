/**
 * Global Server Action & Service Return Contract
 * Standardized discriminated union for all server mutations across the project.
 */

export interface ActionFailure {
  success: false;
  error: string;
  fieldErrors?: Record<string, string[]>;
}

export interface ActionSuccess<T = void> {
  success: true;
  data: T;
}

export type ActionResult<T = void> = ActionSuccess<T> | ActionFailure;

export class ActionError extends Error {
  readonly fieldErrors?: Record<string, string[]>;

  constructor(message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = "ActionError";
    this.fieldErrors = fieldErrors;
  }
}

export function actionSuccess(): ActionSuccess;
export function actionSuccess<T>(data: T): ActionSuccess<T>;
export function actionSuccess<T>(data?: T): ActionSuccess<unknown> {
  return {
    success: true,
    data,
  };
}

export function actionError(
  error: string,
  fieldErrors?: Record<string, string[]>,
): ActionFailure {
  return {
    success: false,
    error,
    ...(fieldErrors ? { fieldErrors } : {}),
  };
}
