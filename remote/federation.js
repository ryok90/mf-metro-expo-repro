const shared = (eager) =>
  Object.fromEntries(
    ['react', 'react-native'].map((name) => {
      const { version } = require(`${name}/package.json`);
      return [name, { singleton: true, eager, requiredVersion: version, version, ...(eager ? {} : { import: false }) }];
    }),
  );

const flags = {
  unstable_patchHMRClient: true,
  // React Native 0.88 never imports InitializeCore, so there is nothing for this one to patch.
  unstable_patchInitializeCore: false,
  unstable_patchRuntimeRequire: true,
};

module.exports = { shared, flags };
