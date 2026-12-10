export type UserRole = 'ADMIN' | 'AGENT' | 'USER';

export interface User {
    id: string;
    email: string;
    name: string;
    phone?: string | null;
    whatsappNumber?: string | null;
    role: UserRole;
    /** The API serialises the entity flag as `is_active`; keep `isActive` for older payloads. */
    is_active?: boolean;
    isActive?: boolean;
}

export interface UpdateProfileRequest {
    name?: string;
    email?: string;
    phone?: string;
    whatsappNumber?: string;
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
    role: 'USER' | 'AGENT';
    acceptedTerms: true;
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
