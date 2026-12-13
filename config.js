/* Emirati Hokm — site settings. This is the only file you edit; keep your copy when you upload a new version. */
window.HOKM_CONFIG = {
  /* Accounts that follow players to any device, one leaderboard for everyone, and bots that learn from everyone.
     Paste the two values from your free Firebase project here (see SETUP.md). Left empty, the game still works:
     players' data then stays on each device. */
  firebase: {
    apiKey: 'AIzaSyBn8Uox6GbdEvB3VvwLMY-QNWvQO3dZUa0',
    databaseURL: 'https://emirati-hokm-default-rtdb.asia-southeast1.firebasedatabase.app'
  },
  /* The "Yo Players" list: when a bot slams a card that takes the trick over one of these players' cards,
     the bot says the line. `user` is the player's username (capital letters don't matter). Add more lines like these. */
  yoPlayers: [
    { user: 'R', say: 'Yo Rashed...' },
    { user: 'Khalifa', say: 'Yo Khalifa...' }
  ]
};
