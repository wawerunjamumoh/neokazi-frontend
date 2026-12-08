/**
 * Normalises the free-text social handles stored on the company profile into
 * absolute, usable URLs. Admins commonly save either a full URL, a bare domain
 * ("instagram.com") or just a handle ("neokazi"), and each of those must still
 * produce a working link.
 */

const SOCIAL_HOSTS: Record<string, string> = {
    instagram: 'instagram.com',
    facebook: 'facebook.com',
    twitter: 'x.com',
    x: 'x.com',
    tiktok: 'tiktok.com',
    youtube: 'youtube.com',
    linkedin: 'linkedin.com',
};

/** Converts any phone-like text into international digits suitable for wa.me. */
export function toWhatsAppPhone(value: string | null | undefined): string | null {
    if (!value) return null;

    let digits = value.replace(/\D/g, '');
    if (!digits) return null;

    if (digits.startsWith('00')) {
        digits = digits.slice(2);
    } else if (digits.startsWith('0')) {
        digits = `254${digits.slice(1)}`;
    }

    // Short codes/partial numbers cannot be opened in WhatsApp.
    return digits.length >= 9 ? digits : null;
}

/** Resolves a phone/email/WhatsApp channel into the right scheme. */
export function resolveDirectContactUrl(
    platform: string | null | undefined,
    handle: string | null | undefined,
    url: string | null | undefined
): string | null {
    const key = (platform ?? '').toLowerCase();
    const value = (url || handle || '').trim();
    if (!value) return null;

    if (key === 'whatsapp') {
        const phone = toWhatsAppPhone(value);
        return phone ? `https://wa.me/${phone}` : null;
    }

    if (key === 'phone') {
        const dialable = value.replace(/[^\d+]/g, '');
        return dialable.replace(/\D/g, '').length >= 7 ? `tel:${dialable}` : null;
    }

    if (key === 'email') {
        const address = value.replace(/^mailto:/i, '').trim();
        return address.includes('@') ? `mailto:${address}` : null;
    }

    return null;
}

/** Resolves a social platform entry into an absolute profile URL. */
export function resolveSocialUrl(
    platform: string,
    handle: string | null | undefined,
    url: string | null | undefined
): string | null {
    const raw = (url || handle || '').trim();
    if (!raw) return null;

    if (/^https?:\/\//i.test(raw)) return raw;
    if (/^mailto:|^tel:/i.test(raw)) return raw;

    const key = (platform ?? '').toLowerCase();
    const host = SOCIAL_HOSTS[key];
    const handleText = (handle || '').trim().replace(/^@/, '');

    // A bare handle is more reliable than a bare domain for social profiles.
    if (host && handleText && !handleText.includes('.') && !/\s/.test(handleText)) {
        return `https://${host}/${handleText}`;
    }

    if (/^([\w-]+\.)+[a-z]{2,}(\/.*)?$/i.test(raw)) {
        return `https://${raw}`;
    }

    return null;
}

/** Human-readable label for a direct contact (the number/address, not the brand). */
export function directContactLabel(
    platform: string | null | undefined,
    handle: string | null | undefined,
    url: string | null | undefined
): string {
    const key = (platform ?? '').toLowerCase();
    const value = (url || handle || '').trim();

    if (key === 'whatsapp' || key === 'phone') {
        const candidate = [handle, url].find(
            (item) => (item ?? '').replace(/\D/g, '').length >= 7
        );
        return (candidate ?? value).trim();
    }

    return (handle || url || '').replace(/^mailto:/i, '').trim();
}
