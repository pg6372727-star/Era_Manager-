

require('dotenv').config();

module.exports = {
  TOKEN: process.env.DISCORD_TOKEN || "",
  language: process.env.LANGUAGE || "en",
  ownerID: process.env.OWNER_IDS ? process.env.OWNER_IDS.split(",") : [""],
  spotifyClientId: process.env.SPOTIFY_CLIENT_ID || "",
  spotifyClientSecret: process.env.SPOTIFY_CLIENT_SECRET || "",
  setupFilePath: './commands/setup.json',
  commandsDir: './commands',
  port: process.env.PORT || 3000,
  embedColor: process.env.EMBED_COLOR || "#e11d2e",
  customEmoji: process.env.CUSTOM_EMOJI !== "false",
  emojiTheme: process.env.EMOJI_THEME || "redwhite",
  helpBannerUrl: process.env.HELP_BANNER_URL || "",
  activityName: process.env.ACTIVITY_NAME || "Kaaju 💤 | Music",
  activityType: process.env.ACTIVITY_TYPE || "WATCHING",
  activityStatus: process.env.ACTIVITY_STATUS || "idle",
  SupportServer: process.env.SUPPORT_SERVER || "",
  embedTimeout: parseInt(process.env.EMBED_TIMEOUT) || 5,
  showProgressBar: process.env.SHOW_PROGRESS_BAR !== "false",
  showVisualizer: process.env.SHOW_VISUALIZER !== "false",
  generateSongCard: process.env.GENERATE_SONG_CARD !== "false",
  metadataTag: process.env.METADATA_TAG !== "false",
  lowMemoryMode: process.env.LOW_MEMORY_MODE === "true",
  errorLog: process.env.ERROR_LOG || "",
  voiceDebug: process.env.VOICE_DEBUG === "true",
  
  applicationEmojis: {
    enabled: process.env.APP_EMOJIS_ENABLED !== "false",
    autoSync: process.env.APP_EMOJIS_AUTO_SYNC !== "false",
    deleteMissing: process.env.APP_EMOJIS_DELETE_MISSING === "true",
    emojiDir: process.env.EMOJI_DIR || './icoms',
  },
  
  nodes: [
    {
      name: "CrateHost Free",
      host: "lavalink-free.cratehost.in",
      port: 443,
      password: "https://cratehost.in",
      secure: true
    }
  ]
}
