export const sel = {
  podcastCard: '[data-testid="podcast-card"]',
  podcastCount: '[data-testid="podcast-count"]',
  filter: 'input[type="search"]',
  sidebar: '[data-testid="podcast-sidebar"]',
  episodeCount: '[data-testid="episode-count"]',
  episodeRow: '[data-testid="episode-row"]',
  episodeDetail: '[data-testid="episode-detail"]',
  episodeDescription: '[data-testid="episode-description"]',
  audioPlayer: '[data-testid="audio-player"]',
  navigationIndicator: '[data-testid="navigation-indicator"]',
} as const;

export const ids = {
  joeBudden: '1535809341',
  newRory: '1572182022',
  serverDown: '4242',
  htmlEpisode: '1000807819628',
  plainEpisode: '1000807117735',
} as const;
