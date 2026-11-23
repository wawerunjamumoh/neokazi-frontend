export interface DashboardSummary {
    totalProperties: number;
    activeListings: number;
    totalAgents: number;
    archivedProperties: number;
}

export interface ActivityLog {
    id: string;
    action: string;       // e.g., 'PROPERTY_CREATED', 'USER_DEACTIVATED'
    actorName: string;
    targetId?: string;
    createdAt: string;
}

export interface AdminPropertyType {
    id: string;
    name: string;
    isActive: boolean;
}
