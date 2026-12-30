// Client-safe template shared by the download and server parser.
export const IMPORT_HEADERS = ["course code", "course title", "credit units", "owning department", "programme name", "level", "semester", "course type"];
export const IMPORT_HEADER_ALIASES = { "programme name": ["programme"] };
export const IMPORT_TEMPLATE = `${IMPORT_HEADERS.join(",")}\n`;
