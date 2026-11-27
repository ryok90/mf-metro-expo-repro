# `@module-federation/metro` in an Expo app: the host and the remote don't load

Reproduction for [module-federation/core#5301](https://github.com/module-federation/core/issues/5301).

Two blank Expo SDK 58 apps (`create-expo-app --template blank`), each with a `metro.config.js` that calls `withModuleFederation`:

- `host/` is the Module Federation host `repro_host`, on port 8081. It renders `repro_remote/Card`.
- `remote/` is the remote `repro_remote`, on port 8082. It exposes `./Card`, which also runs an `import()` of its own.

Both share `react` and `react-native`. Each app has an `.npmrc` with `legacy-peer-deps=true`, because `@module-federation/metro` declares Metro `^0.82.1` as a peer and Expo SDK 58 runs Metro 0.87.1.

| | |
|---|---|
| `@module-federation/metro`, `@module-federation/runtime` | `0.0.0-main-20261127112308` |
| `expo` | 58.1.0 |
| `react-native` | 0.88.1 |
| Runs in | Expo Go, iOS simulator, npm |

## Steps

```bash
(cd host && npm install)
(cd remote && npm install)
```

In two terminals:

```bash
cd remote && npm start
```

```bash
cd host && npm start   # then press i
```

`npm start` clears Metro's cache each time.

## What happens

| 1. As installed | 2. After `./fix.sh 1` | 3. After `./fix.sh 2` |
|---|---|---|
| <img src="screenshots/0-unpatched.png" width="260"> | <img src="screenshots/1-require-runtime-fixed.png" width="260"> | <img src="screenshots/2-both-fixed.png" width="260"> |
| `ReferenceError: Property 'repro_host__r' doesn't exist` | `TypeError: undefined is not a function` | The remote renders, and its own `import()` loads |

### 1. The require runtime is not prefixed

The host stops before it renders anything:

```
ERROR  Unhandled JS Exception: [runtime not ready]: ReferenceError: Property 'repro_host__r' doesn't exist
```

The plugin runs each bundle's modules through `<name>__r(...)`. Its Babel plugin (`babel-plugin/patch-require.js`) prefixes `__r`, `__c`, `__registerSegment` and `__accept` in Metro's runtime, but only in a file whose path includes `metro-runtime/src/polyfills/require.js`. Expo CLI replaces that file with its own copy, `@expo/cli/build/metro-require/require.js`, which the plugin does not match.

`./fix.sh 1` applies [`fixes/1-require-runtime.patch`](fixes/1-require-runtime.patch) to the installed package of both apps: the Babel plugin also matches Expo's file and prefixes those four names in it. Restart both servers.

### 2. The federation loader has nothing under it

The host renders, the remote's entry bundle loads, and the remote's first split bundle (`Card.js`) fails:

```
ERROR  [TypeError: undefined is not a function]
```

`dist/modules/asyncRequire.ts` builds its own bundle loader only `if (!process.env.EXPO_OS)`, then wraps whatever is at `<prefix>__loadBundleAsync`. `babel-preset-expo` inlines `process.env.EXPO_OS`, so under Expo the module expects Expo to have installed a loader:

- In the remote nothing installs one under `repro_remote`, so the wrapper calls `undefined`.
- In the host, `expo` installs its loader after the wrapper and replaces it.

`./fix.sh 2` applies [`fixes/2-bundle-loader.patch`](fixes/2-bundle-loader.patch): the wrapper stays installed, takes a later assignment as the loader underneath it, and builds one from `@expo/metro-runtime` when nothing assigned one. Restart both servers.

### 3. With both applied

The remote renders once the remote's dev server has built the host's entry. Request it once, after both servers are up and before opening the app:

```bash
curl -s -o /dev/null "http://localhost:8082/index.bundle?platform=ios&dev=true&hot=false&lazy=true&transform.engine=hermes&transform.bytecode=1&transform.routerRoot=app&unstable_transformProfile=hermes-stable"
```

Without that request the app reloads in a loop. This is a third problem, which is not part of #5301:

- Expo CLI resolves React Native's `HMRClient` to Expo's own client (`expo/src/async-require/hmr.ts`), so each bundle has its own copy.
- The plugin's `remote-hmr.js` sets the remote's copy up against the remote's dev server. Expo's client then registers the URL from Expo's `getDevServer`, which is the host's entry bundle. The plugin swaps React Native's `getDevServer` in a remote, not Expo's.
- The remote's dev server has no graph for that entry and answers with an error. Expo's client marks hot reloading unavailable, and the next bundle the remote loads (`Card.js`) makes it reload the app.

## The patch on `expo`

`host/package.json` has a `postinstall` that applies [`fixes/0-expo-hmr-client.patch`](fixes/0-expo-hmr-client.patch) to `expo`. It is unrelated to the two problems above and is there so they can be seen: without it, the host's dev server exits with `UnableToResolveError` as soon as the app loads a bundle from the remote's server. That fix is proposed in [expo/expo#54315](https://github.com/expo/expo/pull/54315).
