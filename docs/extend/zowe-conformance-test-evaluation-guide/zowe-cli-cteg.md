# Zowe CLI Conformance

Items marked **Required** are required for a plug-in to be conformant. Items marked **Best Practice** are considered best practices for conformant plug-ins.

## Infrastructure

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 1 | v3 | x | | | Plug-in is constructed on the Imperative CLI Framework. |
| 2 | v3 | x | | | Plug-in is NOT run as a standalone CLI. |
| 3 | v3 | x | | | Plug-in commands write to stdout or stderr via Imperative Framework response.console APIs. |
| 4 | v3 | x | | | If plug-in requires gzip decompression support, leverage the Core CLI built-in support -- do NOT opt-out of the built-in gzip decompression support (specifically, the `mDecode` property of the Imperative RestClient must NOT be overridden). |
| 5 | v3 | x | | | Plug-ins must not have an @zowe/cli peer dependency for improved npm@7 compatibility. The only peer dependencies that should be included are packages which are imported in the plug-in's source code (e.g., @zowe/imperative). |
| 6 | v3 | | x | | In their Imperative config file (defined in the imperative.configurationModule property of package.json), plug-ins should make their imports as few and specific as possible. This can significantly decrease their load time ([Decrease Imperative load time for plugin](https://github.com/zowe/zowe-cli-db2-plugin/pull/53)). |
| 7 | v3 | | x | | HTTP or HTTPS requests to REST APIs should use the @zowe/imperative RestClient instead of a direct dependency on a 3rd-party package like request or axios. |
| 8 | v3 | | x | | Commands contributed by a plug-in should produce exit codes that follow the convention of:<br />- Upon successful execution of the command, return zero; or<br />- If a command fails to execute successfully, return a non-zero value.<br />Plug-in documentation should identify the possible values that may be returned by the plug-in's commands, explaining what each value indicates. |

## Installation

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 9 | v3 | x | | | Plug-in is installable with the zowe plugins install command. |
| 10 | v3 | x | | | Plug-in is installable into the @zowe-vN-lts version of the core Zowe CLI and follows semantic versioning (where "N" = the latest "active" LTS release number). |
| 11 | v3 | x | | | Plug-in is uninstallable via the zowe plugins uninstall command. |
| 12 | v3 | x | | | `@latest` must point to the same version as the most recent zowe lts tag (Note: for v3 it will be `@zowe-v3-lts`). |
| 13 | v3 | | x | | Plug-ins should be able to be installed from a local archive without having to download dependencies from npm. |

## Naming

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 14 | v3 | x | | | If the plug-in introduces a command group name, it does not conflict with existing conformant plug-in group names. |
| 15 | v3 | | x | | Names of CLI commands/groups/options must be in kebab case (lower case & hyphens). Names of properties in zowe.config.json should be camel case. Only alphanumeric characters should be used - `[a-zA-Z0-9-]+`. |
| 16 | v3 | x | | | The following option names/aliases are reserved and must not be used: --response-format-json, --rfj, --help, -h, --help-examples, --help-web, --hw |

## Profiles

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 17 | v3 | x | | | If the plug-in has unique connection details, it introduces a profile that lets users store these details for repeated use. |
| 18 | v3 | | x | | Plug-in users are able to override all profile settings via the command line and/or environment variables. |
| 19 | v3 | x | | | If the plug-in uses a Zowe API-ML integrated API, it (the plug-in) has an option named `base-path` in the profile to used to house the path of the associated service in the API ML. |
| 20 | v3 | x | | | If the plug-in connects to a service, it must include the following profile properties AND they MUST be these exact properties (e.g. host, NOT hostname): 'host', 'port', 'user', 'password'. |
| 21 | v3 | x | | | If the plug-in connects to a service, and the service supports logging in with a token, it must include the following profile properties AND they MUST be these exact properties: 'tokenType', 'tokenValue'. |
| 22 | v3 | x | | | If the plug-in connects to a service, and the service supports logging in with PEM certificates, it must include the following profile properties AND they MUST be these exact properties: 'certFile', 'certKeyFile'. |
| 23 | v3 | x | | | If the plug-in connects to a service, and the service supports logging in with PFX/P12 certificates, it must include the following profile properties AND they MUST be these exact properties: 'certFile', 'certFilePassphrase'. |
| 24 | v3 | x | | | If the plug-in provides an option to reject untrusted certificates, the property must be named "rejectUnauthorized". CLI option should be reject-unauthorized. |
| 25 | v3 | | x | | The plug-in specifies options to be pre-filled by default in zowe.config.json once `zowe config init` has executed. |
| 26 | v3 | x | | | The plug-in supports reading profiles stored in the Zowe Team Config format. |
| 27 | v3 | x | | | The plug-in supports base profiles within a user's Zowe Team Config |
| 28 | v3 | | x | | When host, port, user, or password is missing for a particular command and no default value is set, the user is prompted for the argument. Host, user, and password should NOT have default values. |
| 29 | v3 | x | | | To take advantage of the new 'zowe config auto-init' command, a plugin that works with a single-sign-on, APIML-compliant REST service MUST supply a new object within its plugin definition to identify that REST service. The new IImperative.apimlConnLookup object must be in the plugin's definition. That object includes the apiId and gatewayUrl of the corresponding REST service. The related REST service must also supply its apiId and gatewayUrl in the apiml section of its application.yml definition. Zowe-CLI automatically handles the apimlConnLookup object for the 'zosmf' service. Thus an apimlConnLookup object for 'zosmf' does not have to be specified within a plugin. |
| 30 | v3 | x | | | The plug-in does not use (read or write) v1 profiles. |

## Support

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 31 | v3 | x | | | Submitter describes how support is provided and support details are clearly documented. |

## Documentation

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 32 | v3 | | x | | Plug-in command help is contributed to this repo for the purpose of hosting the ecosystem web-help on Zowe Docs - [https://github.com/zowe/zowe-cli-web-help-generator](https://github.com/zowe/zowe-cli-web-help-generator) |
