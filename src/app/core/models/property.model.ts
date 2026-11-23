export interface PropertyType {
    id: string;
    name: string;
}
export interface ManagedProperty extends PublicProperty {
    status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
    propertyTypeId: string;
    assignedAgents?: { id: string; name: string; email: string }[];
}

export interface PropertyImage {
    id: string;
    url: string;
    order: number;
}

export interface PublicProperty {
    id: string;
    title: string;
    description?: string;
    location: string;
    price: number;
    propertyType?: PropertyType;
    images?: PropertyImage[];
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
