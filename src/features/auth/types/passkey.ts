import type {
  AuthenticationResponseJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/types";

export type PasskeyRegistrationResponse = RegistrationResponseJSON;
export type PasskeyAuthenticationResponse = AuthenticationResponseJSON;

export interface VerifyPasskeyRegistrationParams {
  response: PasskeyRegistrationResponse;
  name?: string;
  createSession?: boolean;
}

export interface VerifyPasskeyAuthParams {
  response: PasskeyAuthenticationResponse;
}

export interface UpdatePasskeyParams {
  id: string;
  name: string;
}

export interface DeletePasskeyParams {
  id: string;
}
