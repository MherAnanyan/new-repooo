export interface IAuthInitialState {
  isLoggedIn: boolean;
  identity_healthy: boolean;
}

export interface ISignInResponse {
  Authorization: string;
  RefreshToken: string;
}

export interface ISignInRequest {
  login: string;
  password: string;
}

export interface IResetPassword {
  email: string;
}

export interface ISetPassword {
  password: string;
  token: string;
}

export interface IRefreshTokenRequest {
  refreshToken: string;
}

export interface IRefreshTokenResponse {
  Authorization: string;
}
