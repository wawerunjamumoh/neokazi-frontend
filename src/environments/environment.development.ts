/**
 * Development environment, used by `ng serve` / the `development` build
 * configuration. Point `apiUrl` at a locally running backend
 * (e.g. 'http://localhost:3000/api/v1') when you have one.
 */
export const environment = {
    production: false,
    apiUrl: 'https://neokazi-webservice.onrender.com/api/v1',
    /** Last-resort WhatsApp number for listing enquiries, digits only (e.g. '254715546179'). */
    whatsappNumber: ''
};
