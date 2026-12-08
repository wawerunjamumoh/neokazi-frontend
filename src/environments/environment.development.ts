/**
 * Development environment, used by `ng serve` / the `development` build
 * configuration. It deliberately points at a local backend: pointing this at
 * the deployed API would let a dev session create and edit production data.
 * Override it here if you are working against a staging API instead.
 */
export const environment = {
    production: false,
    apiUrl: 'http://localhost:3000/api/v1',
    /** Last-resort WhatsApp number for listing enquiries, digits only (e.g. '254715546179'). */
    whatsappNumber: ''
};
