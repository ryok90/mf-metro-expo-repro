const { getDefaultConfig } = require('expo/metro-config');
const { withModuleFederation } = require('@module-federation/metro');
const { shared, flags } = require('./federation');

module.exports = withModuleFederation(
  getDefaultConfig(__dirname),
  {
    name: 'repro_remote',
    filename: 'repro_remote.bundle',
    exposes: { './Card': './Card.js' },
    shared: shared(false),
    shareStrategy: 'version-first',
  },
  { flags },
);
