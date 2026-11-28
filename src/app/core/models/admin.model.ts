export interface DashboardSummary {
    totalProperties: number;
    activeListings: number;
    totalAgents: number;
    archivedProperties: number;
}

export interface DashboardSummaryApiResponse {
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



export interface ActivityLog {
    id: string;
    action: string;
    actorName?: string;
    actor_name?: string;
    actor?: { id?: string; name?: string; email?: string } | null;
    targetId?: string;
    target_id?: string;
    resource?: string;
    status?: 'SUCCESS' | 'FAILED' | 'REVIEW' | string;
    ipAddress?: string;
    ip_address?: string;
    createdAt?: string;
    created_at?: string;
}

export interface ActivityLogListResponse {
    data?: ActivityLog[];
    logs?: ActivityLog[];
    items?: ActivityLog[];
    pagination?: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export interface AdminPropertyType {
    id: string;
    name: string;
    slug: string;
    is_active: boolean;
    isActive?: boolean;
}
