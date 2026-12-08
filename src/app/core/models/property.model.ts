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
    property_id?: string;
    image_url?: string;
    file_key?: string;
    alt_text?: string | null;
    is_cover?: boolean;
    display_order?: number;
    created_at?: string;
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
    propertyType?: PublicPropertyType;
    images?: PublicPropertyImage[] | null;
    agent?: PublicPropertyAgent | null;
    agent_phone_number?: string | null;
}

export function formatPropertyLocation(prop: Pick<PublicProperty, 'area' | 'town' | 'county'>): string {
    return [prop.area, prop.town, prop.county]
        .filter((part): part is string => Boolean(part?.trim()))
        .join(', ');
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
    location?: string;
    price: number;
    status?: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
    is_active?: boolean;
    property_type_id?: string;
    propertyTypeId?: string;
    propertyType?: PropertyType;
    purpose?: 'RENT' | 'SALE';
    currency?: string;
    county?: string;
    town?: string;
    area?: string | null;
    address?: string | null;
    bedrooms?: number | null;
    bathrooms?: number | null;
    size_value?: string | number | null;
    size_unit?: string | null;
    availability_status?: 'AVAILABLE' | 'RENTED' | 'SOLD';
    publication_status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    images?: PropertyImage[];
    assignedAgents?: { id: string; name: string; email: string }[];
}

export interface CreatePropertyDto {
    property_type_id: string;
    title: string;
    description: string;
    purpose: 'RENT' | 'SALE';
    price: number;
    currency: 'KES';
    county: string;
    town: string;
    area: string | null;
    address: string | null;
    bedrooms: number | null;
    bathrooms: number | null;
    size_value: string | null;
    size_unit: string | null;
    availability_status: 'AVAILABLE' | 'RENTED' | 'SOLD';
    publication_status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    // is_active: boolean;
}


export interface PropertyCreateResponse {
    id?: string;
    data?: { id: string };
    property?: { id: string };
}

export interface CreateUploadUrlDto {
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
}

export interface UploadUrlResponse {
    uploadUrl?: string;
    upload_url?: string;
    presignedUrl?: string;
    fileKey?: string;
    imageId?: string;
    image_id?: string;
    id?: string;
}

export interface ImageConfirmResponse {
    message?: string;
    id?: string;
    url?: string | null;
    image_url?: string | null;
    imageId?: string;
    order?: number;
    display_order?: number;
    data?: {
        message?: string;
        id?: string;
        url?: string | null;
        image_url?: string | null;
        order?: number;
        display_order?: number;
    };
}
