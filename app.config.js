// Extends app.json. EXPO_BASE_URL serves the web build from a subpath,
// e.g. /kasauti on GitHub Pages; local dev and phone builds leave it unset.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL ?? '' },
});
