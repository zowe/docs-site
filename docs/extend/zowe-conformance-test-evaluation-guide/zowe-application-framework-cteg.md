# Zowe Application Framework Conformance

Items marked **Required** are required for an application to be conformant. Items marked **Best Practice** are considered best practices for conformant applications.

## Packaging

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 1 | v3 | x | | | Every plugin must have a unique ID. The ID format follows java package naming conventions. The Zowe project reserves org.zowe |
| 2 | v3 | x | | | Every plugin and each of its services must have a version |
| 3 | v3 | x | | | Directory layout adheres to the App filesystem structure |
| 4 | v3 | | x | | Source code is also recommended, but not required to adhere to the App filesystem structure for tooling consistency |
| 5 | v3 | x | | | Plugins must be packaged as part of a Component, so that Component install & management tooling can be used |
| 6 | v3 | x | | | Plugins must not be installed by calling install-app.sh directly, as Component tooling calls it instead. More information is available in "Packaging" conformance section |

## Packaging Format and Manifest

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 7 | v3 | x | | | If the extension is standalone (not bundled with other products), the extension convenience build (non-SMPE) MUST package itself into zip, tar, or pax format. |
| 8 | v3 | x | | | The extension MUST package a manifest.yaml (or manifest.yml, or manifest.json) into final package. |
| 9 | v3 | x | | | If the extension is standalone (not bundled with other products), the manifest file MUST be placed in the root directory after it's extracted or installed. |
| 10 | v3 | x | | | The extension manifest MUST contain "name" definition. |
| 11 | v3 | x | | | If the extension manifest contains definition of "appfwPlugins", it MUST also define "id" definition. |
| 12 | v3 | | x | | It's recommended to define "version" in the extension manifest. |
| 13 | v3 | | x | | It's recommended to define "license" in the extension manifest. |
| 14 | v3 | | x | | It's recommended to define "title" and "description" in the extension manifest. |
| 15 | v3 | | x | | It's recommended to define "build" in the extension manifest to describe the source code information from version control systems. |
| 16 | v3 | | x | | The extension is suggested to define "commands.install", "commands.configure", and/or "commands.start" to instruct Zowe how to install, configure or start in Zowe context. |
| 17 | v3 | | x | | If the extension contains services that will be registered under API-ML, those services MUST be defined as entries of "apimlServices" in the extension manifest. |
| 18 | v3 | | x | | If the extension contains Zowe App Framework plugin(s), these plugins MUST be defined as entries of "appfwPlugins" in the extension manifest. |
| 19 | v3 | | x | | If the extension contains Zowe ZIS plugin(s), these plugins MUST be defined as entries of "zisPlugins" in the extension manifest. |

## Web UIs All

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 20 | v3 | x | | | All Apps must contain an icon image file located somewhere within the /web folder of the plugin and the plugin definition must specify the location relative to the /web folder as the webContent.launchDefinition.imageSrc property |

## Web UI IFrame

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 21 | v3 | x | | | IFrame Apps (apps with framework type "iframe") which embed a top-level iframe within ([API Catalog iframe example](https://github.com/zowe/api-layer/blob/master/zlux-api-catalog/web/index.html)) must use the ID "zluxIframe" for that element. This is required for the app to be a recipient of app to app communication. |
| 22 | v3 | x | | | Zowe resources must be accessed via the iframe-adapter located within zlux-app-manager/bootstrap/web. Use of window.parent or window.top to access the ZoweZLUX object is non-permissible. |

## Web UI Non-IFrame

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 23 | v3 | x | | | DOM elements originating from your App should always be a child of the Zowe viewport DOM element, "com-rs-mvd-viewport" |
| 24 | v3 | x | | | Network requests to the Zowe App Server must never be done without the use of the URI Broker |
| 25 | v3 | | x | | Access to resources outside the App Server should also be made through the URI Broker whenever possible |
| 26 | v3 | x | | | Apps must not pollute the global namespace with regards to Javascript, HTML, and CSS however it is permitted to have 1 Javascript global whose name is equal to the plugin identifier |
| 27 | v3 | x | | | When using a library present in the Zowe App Framework core, you must depend on the same version, as seen in [mvd-externals](https://docs.zowe.org/stable/extend/extend-desktop/mvd-externals/) |
| 28 | v3 | | x | | Web apps should extend the framework's default build scripts for webpack and typescript. |
| 29 | v3 | | x | | Web apps should state the location of their entry point javascript file, relative to the app's web directory, using the "entryPoint" property of the "webContent" attribute of pluginDefinition.json. This assists a single plugin to support multiple versions of the App Framework by distinguishing which content is used with each version. "main.js" is the default when not defined, and is the only value used in v2. |

## UI Design

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 30 | v3 | | x | | Apps should follow the UI Design guidelines at [Zowe UI Guidelines](https://github.com/zowe/community/blob/master/Technical-Steering-Committee/guidelines/ui-guidelines.md) |

## Localization and Internationalization (l10n and i18n)

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 31 | v3 | x | | | If supporting more than one language, the active language to be used for string selection must be retrieved using the get methods in ZoweZLUX.globalization, which determine language by multiple factors |
| 32 | v3 | | x | | If supporting more than one language, no strings visible in a UI should be hard-coded, rather resource strings must be used in accordance with one of the existing internationalization support mechanisms |

## App Server

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 33 | v3 | x | | | Data services should be written such that all synchronous and asynchronous errors are caught. Utilize try-catch and check the existence of error objects from asynchronous calls. Uncaught exceptions effect server responsiveness and disrupt clients |

## Documentation

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 34 | v3 | x | | | Every HTTP API which is intended for 3rd party use must be documented in swagger 2.0. The swagger document must be stored in doc/swagger |
| 35 | v3 | | x | | In addition, it is recommended to have documentation about the format of any Websocket APIs, to be placed within doc |

## Logging

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 36 | v3 | x | | | An Apps non-IFrame web components, or App Framework dataservices (eg Javascript and Typescript) must log only through the "zlux" logger |
| 37 | v3 | x | | | ZSS services log only through the Zowe ZSS Logger |
| 38 | v3 | x | | | Passwords must never be logged |
| 39 | v3 | | x | | Error reporting should follow the standard tooling |

## Encoding

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 40 | v3 | x | | | All application files must be tagged according to their content type |

## Storage

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 41 | v3 | x | | | For persistent storage, user preferences (if applicable to a plugin) must be stored through the configuration data service |
| 42 | v3 | x | | | Regarding persistent storage for other plugin storage needs, storing data outside of the configuration dataservice is permitted only within /workspaceDirectory/app-server or /workspaceDirectory/app-server/pluginStatic with a top-level folder equal to their plugin ID. Plugins must not store information anywhere else in any Zowe directories such as /workspaceDirectory or $ROOT_DIR in order to prevent conflict with future Zowe versions and other plugins |
| 43 | v3 | | x | | It is advisable for the storage of user preferences to use environment variables for locating directories. Use of the workspace directory environment variable is not required, but should be considered to subvert the use of hard-coded paths |
| 44 | v3 | x | | | To be HA compatible, you should use some or all of the storage APIs of Zowe which include but are not limited to the caching service of the API ML, storage API of the App server, and storage API of ZSS |

## Directory and File Ownership Permissions

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 45 | v3 | x | | | A conformant application must not modify the contents of the Zowe runtime USS directory and it must not change any directory or file permissions or ownership |
| 46 | v3 | | x | | A conformant application must not modify the permissions or ownership of a Zowe workspace directory |

## Lifecycling as a Zowe address space

If the service should be lifecycled by Zowe, then:

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 47 | v3 | x | | | it should provide and specify in its Component manifest a start.sh script |
| 48 | v3 | | x | | a validate.sh script |
| 49 | v3 | | x | | a configure.sh script |
| 50 | v3 | x | | | If the service introduces new environment variables to the zowe.yaml file, these should be prefixed by the provider ID to avoid collisions |

## Support

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 51 | v3 | x | | | Submitter describes how Support is provided and Support details are clearly documented |
