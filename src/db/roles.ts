/**
 * User database website. Terpisah dari user database agent (fourease_owner/fourease_app).
 * - owner: pemilik database, hanya dipakai untuk migrasi.
 * - app: dipakai website saat berjalan, hanya boleh membaca dan menulis data.
 */
export const WEB_DATABASE = "fourease_web";
export const WEB_OWNER_ROLE = "web_owner";
export const WEB_APP_ROLE = "web_app";
export const WEB_SCHEMA = "web";
