/**
 * Production environment. This is the file the production build compiles in.
 * The `development` configuration replaces it with `environment.development.ts`.
 *
 * The API URL is baked in at build time. To target a different backend, rebuild
 * with the value below changed (or pass it through the Docker build args).
 */
export const environment = {
    production: true,
    apiUrl: 'https://neokazi-webservice.onrender.com/api/v1',
    /** Last-resort WhatsApp number for listing enquiries, digits only (e.g. '254715546179'). */
    whatsappNumber: ''
};
