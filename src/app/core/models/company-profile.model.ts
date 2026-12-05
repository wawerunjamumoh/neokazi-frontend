export interface SocialHandle {
    platform: 'linkedin' | 'instagram' | 'tiktok' | 'email' | 'phone' | 'facebook' | 'X' | 'youtube' | 'whatsapp' | string;
    handle: string;
    url: string;
}

export interface CompanyProfile {
    id: number;
    companyName: string;
    bio: string;
    socialHandles: SocialHandle[];
    logoUrl: string | null;
    licenceNumber: string | null;
    physicalAddress: string | null;
}
