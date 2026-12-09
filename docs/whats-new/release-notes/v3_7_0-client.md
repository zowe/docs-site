# Zowe client 3.7.0 (December 2026)

Welcome to the Zowe Version 3.7.0 release for client components!

See [New features and enhancements](#new-features-and-enhancements) for a full list of changes to the functionality. See [Bug fixes](#bug-fixes) for a list of issues addressed in this release.

**Download v3.7.0 build**: Want to try new features as soon as possible? You can download the v3.7.0 build for client components from [Zowe.org](https://www.zowe.org/download.html).

## New features and enhancements

Zowe Version 3.7.0 contains the enhancements that are described in the following topics.

### Zowe CLI

#### Zowe CLI (Core)

:::warning breaking
- Removed support for loading plug-ins from team configuration properties. The pre-existing `zowe plugins install` command is the only supported method for installing Zowe CLI plug-ins. ([#2940](https://github.com/zowe/zowe-cli/pull/2940))
:::
- Added the `--allowed-login-method` connection option to CLI base connection options (`direct-basic`, `direct-cert-pem`, `apiml-basic`, `apiml-cert-pem`, `prompt`). This restricts which credentials a user is prompted for when logging into a service or updating stored credentials, so that they comply with site requirements. Defaults to `prompt` when omitted. ([#2906](https://github.com/zowe/zowe-cli/issues/2906))
- Added `--tso-account` and `--tso-procedure` options to `zowe zos-files` commands, and corresponding `tsoAccount`/`tsoProcedure` properties to the zosmf profile. When set, they are sent as the `X-IBM-Request-Acctnum` and `X-IBM-Request-Proc` headers on data set and USS z/OSMF REST requests that support them. ([#2653](https://github.com/zowe/zowe-cli/issues/2653))
- Added a postinstall check that verifies the Secrets SDK has a keyring prebuild your platform can load. Because `@zowe/secrets-for-zowe-sdk` is an optional dependency, npm silently omitted it whenever its install script failed, and the first sign of trouble was a `Failed to load Keytar module` error the next time a command needed a credential. You now get a warning at the end of the install that names the binary that was expected and the steps to repair it, with the full workaround documented under [Troubleshooting](https://github.com/zowe/zowe-cli/blob/master/packages/secrets/README.md#troubleshooting). ([#2777](https://github.com/zowe/zowe-cli/issues/2777))

#### Zowe CLI Imperative Framework

:::warning breaking
- Removed support for loading plug-ins from team configuration properties. The pre-existing `zowe plugins install` command is the only supported method for installing Zowe CLI plug-ins. ([#2940](https://github.com/zowe/zowe-cli/pull/2940))
:::
- Updated `ProfileInfo.initSessCfg` to include the `hostKey`, `privateKey`, and `keyPassphrase` properties when creating a session from a profile. ([#2896](https://github.com/zowe/zowe-cli/issues/2896))
- Replaced the `fast-glob` dependency with the more lightweight alternative `tinyglobby`. ([#2951](https://github.com/zowe/zowe-cli/pull/2951))
- Updated connection prompting logic to honor the `allowedLoginMethod` property. A user is now prompted only for the credentials that the method allows (`direct-basic`, `direct-cert-pem`, `apiml-basic`, `apiml-cert-pem`, or `prompt`), `apiml-*` methods exchange credentials for an APIML token and store only that token, and `direct-*` methods store credentials directly. Defaults to `prompt` when omitted. ([#2906](https://github.com/zowe/zowe-cli/issues/2906))
- Added an `allowedLoginMethod` base profile property that lets administrators restrict which credential type (`direct-basic`, `direct-cert-pem`, `apiml-basic`, `apiml-cert-pem`, or `prompt`) users are prompted for when logging into a service, so entered credentials comply with site requirements. Defaults to `prompt` (existing behavior) when method is not chosen. ([#2653](https://github.com/zowe/zowe-cli/issues/2653))
- Added the `authOrder` base profile property to the team config schema so it is validated and available for editor IntelliSense. Previously `authOrder` was accepted at runtime but omitted from the schema. ([#2653](https://github.com/zowe/zowe-cli/issues/2653))
- If you already have a `zowe.schema.json` file, run `zowe config update-schemas` (or `zowe config init` again) after upgrading to pick up the new `allowedLoginMethod` and `authOrder` properties. ([#2653](https://github.com/zowe/zowe-cli/issues/2653))
- Updated `TextUtils.getTable` to detect numeric columns and right-align them using `cli-table3` colAligns support. ([#2825](https://github.com/zowe/zowe-cli/pull/2825))

#### DB2 Plug-in for Zowe CLI

:::warning breaking
- Dropped Node.js 20 support. Node.js 22 or newer is required; CI covers Node.js 22, 24, and 26. ([#262](https://github.com/zowe/zowe-cli-db2-plugin/pull/262))
:::

### Zowe Explorer for Visual Studio Code

#### Zowe Explorer (Core)

- See the [Zowe Explorer](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/zowe-explorer/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Explorer API

- See the [Zowe Explorer API](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/zowe-explorer-api/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Explorer for IBM z/OS FTP

- See the [Zowe® Explorer for IBM® z/OS® FTP](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/zowe-explorer-ftp-extension/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Explorer ESLint Plug-in

- See the [Zowe Explorer ESLint Plug-in](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/eslint-plugin-zowe-explorer/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Remote SSH (ZRS)

- See the [Zowe Remote SSH](https://github.com/zowe/zowe-explorer-vscode/blob/release/3.7/packages/zowex-for-zowe-explorer/CHANGELOG.md) changelog for updates included in this release.

### Zowe Explorer plug-in for IntelliJ IDEA

- See the [Zowe Explorer plug-in for IntelliJ IDEA](https://github.com/zowe/zowe-explorer-intellij/blob/release/v2.4.0/CHANGELOG.md) changelog for updates included in this release.

## Bug fixes

Zowe Version 3.7.0 contains the bug fixes that are described in the following topics.

### Zowe CLI

#### Zowe CLI (Core)

- Added validation of the structure of schema files downloaded from URLs via the `zowe config import` command, and added a prompt when an existing file would be overwritten with the downloaded schema. ([#2985](https://github.com/zowe/zowe-cli/pull/2985))
- Updated the `minimatch` dependency for technical currency. ([#3001](https://github.com/zowe/zowe-cli/pull/3001))
- Updated minimum supported version of Node from 20 to 22.11.0. ([#2951](https://github.com/zowe/zowe-cli/pull/2951))
- Add validation to the `tso` command group to reject values for the `servletKey` and `appKey` arguments that contain illegal characters. ([#2953](https://github.com/zowe/zowe-cli/pull/2953))
- Fixed the `postinstall` plug-in validation script so that it no longer runs through a shell. ([#2948](https://github.com/zowe/zowe-cli/pull/2948))
- Fixed `zowe daemon enable` and `zowe daemon disable` on Windows so that their background script no longer runs `ping` or `sleep` by bare name. ([#2921](https://github.com/zowe/zowe-cli/pull/2921))
- Fixed a bug that could allow invalid characters in a data set name when the data set is being edited. ([#2894](https://github.com/zowe/zowe-cli/pull/2894))
- Fixed the daemon client reporting a command as successful when the daemon closed the connection without sending an exit code. ([#2873](https://github.com/zowe/zowe-cli/pull/2873))

#### Zowe CLI Imperative Framework

- Resolved issue with optional chaining in the `ConfigAutoStore` class's `_storeSessCfgProps` function. ([#2992](https://github.com/zowe/zowe-cli/pull/2992))
- Improved how `zowe config import` determines whether a location is a web address or a local file. ([#2969](https://github.com/zowe/zowe-cli/pull/2969))
- Improved local path handling for schema updates and downloads, and refined schema update reporting. ([#2965](https://github.com/zowe/zowe-cli/pull/2965))
- Updated minimum supported version of Node from 20 to 22.11.0. ([#2951](https://github.com/zowe/zowe-cli/pull/2951))
- Fixed handling of default applications when opening files with the `zowe config edit` command, and required trust confirmation before using a custom editor. ([#2960](https://github.com/zowe/zowe-cli/pull/2960))
- Censored secure values in the arguments and response objects written to the log at trace level by the `CommandProcessor` class. ([#2955](https://github.com/zowe/zowe-cli/pull/2955))
- Censored sensitive request information in REST client errors. ([#2949](https://github.com/zowe/zowe-cli/pull/2949))
- Fixed `AbstractRestClient` class to throw an error when a custom `checkServerIdentity` callback is combined with certificate account authentication (`certAccount`) since these options are incompatible. ([#2958](https://github.com/zowe/zowe-cli/pull/2958))
- Restricted application and event names to safe path components and rejected linked event paths. Event writes now validate file identity before truncation and use the validated descriptor. ([#2950](https://github.com/zowe/zowe-cli/pull/2950))
- Improved diagnostic logging to reduce unnecessary trace data. ([#2945](https://github.com/zowe/zowe-cli/pull/2945))
- Censored secure values in the arguments and response objects included in error details. ([#2930](https://github.com/zowe/zowe-cli/pull/2930))
- Censored diagnostic information in the event of an error during execution of the `Imperative.init` function. ([#2943](https://github.com/zowe/zowe-cli/pull/2943))
- Fixed `ProfileInfo.initSessCfg` to include the `allowedLoginMethod` and `authOrder` properties when creating a session from a profile. ([#2929](https://github.com/zowe/zowe-cli/pull/2929))
- Censored secure values in the arguments and response objects included in error details when a chained handler argument mapping fails. ([#2930](https://github.com/zowe/zowe-cli/pull/2930))
- Updated the `EnvQuery.getEnvItemVal` function to censor additional Zowe-prefixed environment variables. ([#2936](https://github.com/zowe/zowe-cli/pull/2936))
- Replaced the `deepmerge` dependency with `deepmerge-ts` for technical currency. ([#2941](https://github.com/zowe/zowe-cli/pull/2941))
- Updated the `brace-expansion` and `markdown-it` dependencies for technical currency. ([#2913](https://github.com/zowe/zowe-cli/pull/2913))
- The `ProfileCredentials.defaultCredMgrWithKeytar` function now rejects a `requireKeytar` callback that resolves without providing a keyring. Previously, the credential manager was initialized with no keyring and no load error, so the first credential operation failed with the unhelpful `Keytar was not properly loaded due to an unknown cause` message. ([#2898](https://github.com/zowe/zowe-cli/pull/2898))
- Updated the `EnvQuery.getCmdOutput` function so that commands are no longer spawned with the `shell` option. ([#2905](https://github.com/zowe/zowe-cli/pull/2905))
- Fixed a performance issue when evaluating set log levels and Node version warnings. ([#2894](https://github.com/zowe/zowe-cli/pull/2894))
- Updated the `ConfigSchema.buildSchema` API so the generated config schema sets `additionalProperties: false` on profile objects. Editors now report errors when profile properties such as `user` or `password` are mistakenly placed at the same level as the `properties` object, where they would be silently ignored. ([#2882](https://github.com/zowe/zowe-cli/pull/2882))
- Restricted default permissions on log files written by the Imperative logger. ([#2874](https://github.com/zowe/zowe-cli/pull/2874))

#### DB2 Plug-in for Zowe CLI

- Updated the `follow-redirects` and `adm-zip` dependencies for technical currency. ([#267](https://github.com/zowe/zowe-cli-db2-plugin/pull/267))
- Migrated to `ibm_db` 4.1.0 to fix issues in Linux environments with offline installations. ([#262](https://github.com/zowe/zowe-cli-db2-plugin/pull/262))

#### z/OS FTP Plug-in for Zow CLI 

- Bundled the `zos-node-accessor` package for technical currency. ([#226](https://github.com/zowe/zowe-cli-ftp-plugin/pull/226))

### Zowe Explorer

#### Zowe Explorer (Core)

- See the [Zowe Explorer](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/zowe-explorer/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Explorer API

- See the [Zowe Explorer API](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/zowe-explorer-api/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Explorer for IBM z/OS FTP

- See the [Zowe® Explorer for IBM® z/OS® FTP](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/zowe-explorer-ftp-extension/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Explorer ESLint Plug-in

- See the [Zowe Explorer ESLint Plug-in](https://github.com/zowe/zowe-explorer-vscode/blob/main/packages/eslint-plugin-zowe-explorer/CHANGELOG.md) changelog for updates included in this release.

#### Zowe Remote SSH (ZRS)

- See the [Zowe Remote SSH](https://github.com/zowe/zowe-explorer-vscode/blob/release/3.7/packages/zowex-for-zowe-explorer/CHANGELOG.md) changelog for updates included in this release.

### Zowe Explorer plug-in for IntelliJ IDEA

- See the [Zowe Explorer plug-in for IntelliJ IDEA](https://github.com/zowe/zowe-explorer-intellij/blob/release/v2.4.0/CHANGELOG.md) changelog for updates included in this release.

### Vulnerabilities fixed

Zowe discloses fixed vulnerabilities in a timely manner giving you sufficient time to plan your upgrades. Zowe does not disclose the vulnerabilities fixed in the latest release as we respect the need for at least 45 days to decide when and how you upgrade Zowe. When a new release is published, Zowe publishes the vulnerabilities fixed in the previous release. For more information about the Zowe security policy, see the [Security page](https://www.zowe.org/security.html) on the Zowe website.
