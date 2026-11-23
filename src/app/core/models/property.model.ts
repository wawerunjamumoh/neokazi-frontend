export interface PropertyType {
    id: string;
    name: string;
    slug?: string;
}

/** Image shape returned by the authenticated property-management endpoints. */
export interface PropertyImage {
    id: string;
    url: string;
    order: number;
}

/** Public listing image shape returned by the public listings endpoints. */
export interface PublicPropertyImage {
    id: string;
    image_url?: string | null;
    alt_text: string | null;
    is_cover: boolean;
    display_order: number;
}

export interface PublicPropertyType extends PropertyType {
    slug: string;
}

export interface PublicPropertyAgent {
    name?: string;
    phone?: string | null;
    phone_number?: string | null;
}

/** Matches the backend PublicPropertyResponseDto JSON response. */
export interface PublicProperty {
    id: string;
    property_type_id: string;
    title: string;
    description: string;
    purpose: string;
    price: number | string;
    currency: string;
    county: string;
    town: string;
    area: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    size_value: string | null;
    size_unit: string | null;
    availability_status: string;
    published_at: string;
    created_at: string;
    propertyType: PublicPropertyType;
    images?: PublicPropertyImage[] | null;
    agent?: PublicPropertyAgent | null;
    /** Optional flat contact field for APIs that expose the agent number directly. */
    agent_phone_number?: string | null;
}

export interface PublicPropertyPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PublicPropertyListResponse {
    data: PublicProperty[];
    pagination: PublicPropertyPagination;
}

/** Shape used by authenticated workspace property endpoints. */
export interface ManagedProperty {
    id: string;
    title: string;
    description?: string;
    location: string;
    price: number;
    status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
    propertyTypeId: string;
    propertyType?: PropertyType;
    images?: PropertyImage[];
    assignedAgents?: { id: string; name: string; email: string }[];
}

export interface CreatePropertyDto {
    title: string;
    description: string;
    location: string;
    price: number;
    propertyTypeId: string;
}

export interface UploadUrlResponse {
    uploadUrl: string;
    imageId: string;
}
