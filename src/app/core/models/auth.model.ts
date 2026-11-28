export type UserRole = 'ADMIN' | 'AGENT';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    isActive?: boolean;
}

export interface LoginRequest {
    identifier: string;
    password: string;
}

export interface RegisterUserRequest {
    name: string;
    email: string;
    phone?: string;
    password: string;
}

export interface AuthResponse {
    message?: string;
    /** Some auth endpoints return token values at the top level. */
    accessToken?: string;
    refreshToken?: string;
    /** Login response format: { message, tokens: { accessToken, refreshToken } }. */
    tokens?: {
        accessToken: string;
        refreshToken?: string;
    };
    user?: User;
}

export interface DashboardSummary {
    properties: {
        total: number;
        published: number;
        draft: number;
        archived: number;
    };
    agents: {
        total: number;
        active: number;
    };
}
