const { getDefaultConfig } = require('expo/metro-config');
const { withModuleFederation } = require('@module-federation/metro');
const { shared, flags } = require('./federation');

module.exports = withModuleFederation(
  getDefaultConfig(__dirname),
  {
    name: 'repro_host',
    remotes: { repro_remote: 'repro_remote@http://localhost:8082/mf-manifest.json' },
    shared: shared(true),
    shareStrategy: 'loaded-first',
  },
  { flags },
);
