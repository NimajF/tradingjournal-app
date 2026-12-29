// Used by the <title> template and the client title sync, so the name lives in one place.
export const APP_NAME = "Edgebook";

export const SIDEBAR_COLLAPSED_COOKIE = "sidebar-collapsed";
export const SIDEBAR_CLOSED_COOKIE = "sidebar-closed";

// How the sidebar and header sit on the page. Temporary until one is picked.
// float -> sidebar and header as floating cards
// flush -> attached to the edges, separated by hairlines
// inset -> sidebar on the page, content in one rounded panel
export type ShellStyle = "float" | "flush" | "inset";
export const SHELL_STYLE = "flush" as ShellStyle;

// How the controls look. Switch here to compare them.
// classic -> the original buttons, fields and sizes
// compact -> accent-filled buttons, soft fields, 8px corners and smaller
// chrome. Lives in src/app/ui-compact.css
export type UiStyle = "classic" | "compact";
export const UI_STYLE = "compact" as UiStyle;

// When a server action throws instead of returning { error }, usually no connection.
export const ACTION_FAILED_MESSAGE =
  "Something went wrong. Check your connection and try again.";
