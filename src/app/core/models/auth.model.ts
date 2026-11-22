export type UserRole = 'ADMIN' | 'AGENT';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    isActive?: boolean;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken?: string;
    user?: User;
}
