export interface PropertyType {
    id: string;
    name: string;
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
