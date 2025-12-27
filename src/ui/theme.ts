
export const theme = {
  colors: {
    bg: "#222831",
    surface: "#393E46",
    primary: "#00ADB5",
    accent: "#FF5722",
    text: "#EEEEEE",
    muted: "#BDBDBD",
  },
} as const;

export type Theme = typeof theme;