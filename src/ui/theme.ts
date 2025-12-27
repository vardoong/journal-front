
export const theme = {
  colors: {
    bg: "#222831",
    surface: "#393E46",
    primary: "#00ADB5",
    text: "#EEEEEE",

    inner: "#8d8d8d",
    muted: "#BDBDBD",
    accent: "#FF5722",
    danger: "#ff4d4f",
  },
} as const;

export type Theme = typeof theme;