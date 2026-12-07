# Zowe server 3.6.0 (November 2026)

Welcome to the Zowe server Version 3.6.0 release for server components!

See [New features and enhancements](#new-features-and-enhancements) for a full list of changes to the functionality. See [Bug fixes](#bug-fixes) for a list of issues addressed in this release.

**Download v3.6.0 build**: Want to try new features as soon as possible? You can download the v3.6.0 build from [Zowe.org](https://www.zowe.org/download.html).

## New features and enhancements

Zowe Version 3.6.0 server components contain the enhancements that are described in the following topics.


### Zowe API Mediation Layer (API ML) 

:::warning Breaking changes

The following changes in API ML 3.6.0 can affect existing deployments. Review each change before you upgrade.

* Actuator endpoints now require authentication. ([#4917](https://github.com/zowe/api-layer/issues/4917))
* Simple requests are no longer allowed for login, which strengthens protection against cross-site request attacks. ([#4823](https://github.com/zowe/api-layer/issues/4823))
* The `apiml.service.allowEncodedSlashes` property has been removed in favor of `enableStrictUrlValidation`. ([#4830](https://github.com/zowe/api-layer/issues/4830))
* Strict URL validation is now kept as the default behavior. ([#4812](https://github.com/zowe/api-layer/issues/4812))

For required configuration changes and mitigation steps, see [API ML v3.6 upgrade and security enhancements](../api-ml-v3.6-upgrade-and-security-enhancements.md). For all breaking changes in Zowe v3, see [Breaking changes](../breaking-changes-v3.md).

:::

#### New API ML features

* Added enhanced logging options for the modulith (single-service) deployment. ([#5002](https://github.com/zowe/api-layer/issues/5002))
* Added an environment variable configuration layer for the Eureka client intervals. ([#4794](https://github.com/zowe/api-layer/issues/4794))
* The API Catalog can now use a client certificate to obtain API documentation from services. ([#4844](https://github.com/zowe/api-layer/issues/4844))
* Added the ability to define a local address binding for outbound connections. ([#4815](https://github.com/zowe/api-layer/issues/4815))
* Implemented an allowlist for URL domains. ([#4656](https://github.com/zowe/api-layer/issues/4656))
* Domain allowlist validations now support IP masks. ([#4898](https://github.com/zowe/api-layer/issues/4898))
* Added a `quiet` logging level. ([#4760](https://github.com/zowe/api-layer/issues/4760))
* Permissions are now required to use debug mode with the modifiable actuator. ([#4820](https://github.com/zowe/api-layer/issues/4820))
* OIDC validation now returns the token claims. ([#4641](https://github.com/zowe/api-layer/issues/4641))
* Allow both environment variables and zowe.yaml mapped properties to influence the domain allow list. ([#5006](https://github.com/zowe/api-layer/issues/5006))
* Multiple public keys can now be used for signature verification of PATs. ([#5015](https://github.com/zowe/api-layer/issues/5015))
* Added a z/OSMF JWT preflight check. ([#4531](https://github.com/zowe/api-layer/issues/4531))
* Added OpenTelemetry log signals for invalid authentication attempts. ([#4551](https://github.com/zowe/api-layer/issues/4551))
* Added the property `zowe.network.allowedDomains` to control which domains are accepted in API URLs during Discovery Service onboarding. By default, the list includes external domains and HA LPAR hostnames but rejects URLs which use other domains. ([#4801](https://github.com/zowe/zowe-install-packaging/pull/4801))

### Zowe installation and packaging

- Expanded the `example-zowe.yaml` configuration file with APIML modulith logging options, including feature-specific debug logging and file-only DEBUG/TRACE output, helping administrators troubleshoot APIML while reducing messages sent to the console or spool. ([#4913](https://github.com/zowe/zowe-install-packaging/pull/4913))
- In high availability (HA) mode, Zowe now creates a merged YAML configuration file in the workspace `.env` directory for each instance, applies that instance’s overrides, and exposes the file path through `ZWE_HA_INSTANCE_CONFIG` so components can load the correct settings. ([#4759](https://github.com/zowe/zowe-install-packaging/pull/4759))
- Added a command `zwe validate zosmf jwt` to verify that z/OSMF JWT authentication works when Zowe is configured to use it. The check runs at startup by default and can be changed to a warning or disabled with `zowe.launchScript.startupChecks.zosmfjwt`. ([#4727](https://github.com/zowe/zowe-install-packaging/pull/4727))
- Updated the example `example-zowe.yaml` file to document APIML logging levels (`quiet`, `info`, or `debug`), which let administrators control log verbosity globally or for individual APIML components. The default level is `info`. ([#4827](https://github.com/zowe/zowe-install-packaging/pull/4827))
- Improved the handling of temporary files and directories to restrict unauthorized access. ([#4820](https://github.com/zowe/zowe-install-packaging/pull/4820))
- Updated the sequence of workflows in PSWI. The reordered PSWI workflows now set up key rings and certificates then create and sign certificate requests and then load the signed certificate. ([#4854](https://github.com/zowe/zowe-install-packaging/pull/4854))
- `zwe init certificate` now generates a random password when `password` or `caPassword` is at its default value. This enhancement is only for `PKCS12` based certificate. Key ring setup scenarios are unaffected. ([#4866](https://github.com/zowe/zowe-install-packaging/pull/4866))

#### Zowe Launcher

- Updated the `QuickJS` attribution and build example to reference `zowe/quickjs-portable`, keeping the source information in project notices accurate and consistent. ([#228](https://github.com/zowe/launcher/pull/228))
- Updated the Launcher build to use the same `QuickJS` engine as `configmgr` from `zowe/quickjs-portable` and included its required `libbf` and `debugutil` sources, keeping the components aligned on the same version of the engine. ([#222](https://github.com/zowe/launcher/pull/222))
- Replaced regex-based detection of the standard date prefix in the Launcher system messages with an internal routine, removing the regex library dependency while preserving message filtering. ([#206](https://github.com/zowe/launcher/pull/206))
- Set the Launcher STC’s default umask to `0022`, so newly created files use `644` permissions and directories use `755`, restricting write access to their owner. ([#212](https://github.com/zowe/launcher/pull/212))

### Zowe Application Framework

### Zlux Editor
-	Added element IDs to all UI components (dialogs, menu bar, tabs, nav, file explorer) for Selenium test automation. ([#387](https://github.com/zowe/zlux-editor/pull/387))
-	Added an enhancement so that the Editor now saves your open tabs and restores them after you reopen the Editor, so you can resume where you left off. ([#386](https://github.com/zowe/zlux-editor/pull/386))
-	Enhanced the Session picker dialog on startup to let users choose which session to restore, create new sessions, or start empty. ([#386](https://github.com/zowe/zlux-editor/pull/386))
-	Added support for multiple sessions. Users can now organize tabs by project or task and switch between them via Session menu. ([#386](https://github.com/zowe/zlux-editor/pull/386))
-	Enhanced the editor to back up each session before saving, so your open tabs can be restored if the session file corrupts. ([#386](https://github.com/zowe/zlux-editor/pull/386))
-	Enhanced the editor so that if a session file is corrupted, the editor can restore your open tabs from a backup file. ([#386](https://github.com/zowe/zlux-editor/pull/386))
-	Added an enhancement so that you can quickly open file paths, datasets, and URLs from editor text with Ctrl+Click (Cmd+Click on macOS). ([#373](https://github.com/zowe/zlux-editor/pull/373))
-	Added an enhancement so that AT-TLS files highlight automatically, with hover help for keywords and referenced rules. ([#380](https://github.com/zowe/zlux-editor/pull/380))
-	Added an enhancement so that you can now navigate AT-TLS policies faster by going from a reference to its declaration or finding all its references. ([#380](https://github.com/zowe/zlux-editor/pull/380))


### Zlux App Server
-	Added the optional `requiresRbac` setting to dataservice definitions, so services can return `403` when `RBAC` is disabled. ([#419](https://github.com/zowe/zlux-app-server/pull/419))
-	Added `components.app-server.node.mediationLayer.server.userid` and `.password`, which default to the Discovery service `apiml.discovery` credentials. These are required to register to the API Mediation Layer when `zowe.verifyCertificates` is `DISABLED`. [(#416)](https://github.com/zowe/zlux-app-server/pull/416)
-	Plug-in preferences are copied into instances without shell parsing, reducing command-injection risk. ([#378](https://github.com/zowe/zlux-app-server/pull/378))
-	Plug-ins now provide launch-menu folders that appear automatically in the desktop, including in development environments. ([#695](https://github.com/zowe/zlux-app-manager/pull/695))
- Administrators can now configure the server to register statically with API Mediation Layer instead of Eureka, supporting deployments that require static registration. To opt-in to this behavior, set YAML property `components.app-server.node.mediationLayer.static` to `true`. ([#358](https://github.com/zowe/zlux-app-server/pull/358))


### Zlux Server Framework

:::warning Breaking change

The unauthenticated `/server/proxies` endpoint has been removed. ([#703](https://github.com/zowe/zlux-server-framework/pull/703))

The endpoint exposed the ZSS hostname and port to unauthenticated users. Any script, plug-in, or monitoring that calls `/server/proxies` will no longer work. The agent hostname is now available through the authenticated `/server/environment` response (`agent.host`). Plug-ins can retrieve it with `ZoweZLUX.environment.getAgentHost()`.

:::

- RBAC can now be used on for WebSocket dataservices, which will use the 'GET' method for SAF profiles. ([#710](https://github.com/zowe/zlux-server-framework/pull/710))
- Added RBAC support for WebSocket dataservices so that administrators can control who can access them. ([#704](https://github.com/zowe/zlux-server-framework/pull/704))
- Added authenticated access to the agent hostname so administrators can securely configure plugins to connect to the correct host. ([#703](https://github.com/zowe/zlux-server-framework/pull/703))
- Added optional per-component host allowlists in zowe.yaml so administrators can restrict TN3270 and VT connections to approved hosts. ([#702](https://github.com/zowe/zlux-server-framework/pull/702))


### Zowe Common C
-	Added `SHA-3` support to the `ICSF` digest wrapper, enabling applications to calculate `SHA3-224`, `SHA3-256`, `SHA3-384`, and `SHA3-512` digests. ([#594](https://github.com/zowe/zowe-common-c/issues/594))
-	`utils.c` gains bounded string helpers `strcpySafe`, `strncpySafe`, `strcatSafe`, `strncatSafe`, and `strlenSafe`. They follow the argument shape of the `C11 Annex K _s` functions, so each buffer is followed immediately by its own size, treat that size as the size of the buffer, always null-terminate, and return -1 when the destination was too small to hold the whole result. They are deliberately not named `_s: Annex K` is optional, z/OS does not provide it, those identifiers are reserved for it, and these do not implement its semantics (constraint handlers, `errno_t`, `rsize_t`). [(#655)](https://github.com/zowe/zowe-common-c/pull/655)
-	Made `zowe-common-c` compatible with `clang/llvm` on z/OS and Linux. ([#596](https://github.com/zowe/zowe-common-c/pull/596))
-	Kept `configmgr` validate output concise by showing JSON debug details only when tracing is enabled. ([#553](https://github.com/zowe/zowe-common-c/pull/553))
-	Added active PC caller tracking so termination rejects new calls, waits for existing callers before freeing server resources, and reports the caller count to prevent `ABENDs` during shutdown. ([#569](https://github.com/zowe/zowe-common-c/pull/569))
-	Added `isMultiByteCCSID()` on z/OS, Linux, and AIX so file serving can detect multibyte CCSIDs and use UTF-8 for those files, preventing character corruption while preserving existing single-byte behavior. ([#592](https://github.com/zowe/zowe-common-c/issues/592))
-	Added `parseEncodingValue()` on z/OS, Linux, and AIX so callers can provide charset names or decimal CCSIDs, request raw-byte handling with the binary sentinel value, and detect unrecognized inputs. ([#593](https://github.com/zowe/zowe-common-c/issues/593))
-	Added IANA-listed IBM-NNNN codepages and the `IBM1047` and `IBM-819 (ISO-8859-1)` aliases to charset lookup, and made auto valid for `sourceEncoding` and `targetEncoding` so callers can use more IBM encodings or explicitly select the existing automatic defaults. ([#593](https://github.com/zowe/zowe-common-c/issues/593))
- Added independent `sourceEncoding` and `targetEncoding` options to `/unixfile` requests, so callers can override either value, use the tagged or native source `CCSID` and automatic web target by default or with auto, stream raw bytes with binary, and keep using legacy aliases. ([#593](https://github.com/zowe/zowe-common-c/issues/593))
-	Added a new function `cmsTestAuth2` so core services can test any SAF authorization level in `XMEM` and corrected the `ALTER` level value so checks use the proper permission. ([#635](https://github.com/zowe/zowe-common-c/issues/635))
-	Added support for `STRICT` and `NONSTRICT` mode in `TLS HTTP` client. ([#616](https://github.com/zowe/zowe-common-c/pull/616))

#### Chore
- The `configmgr-rexx` build (`ZWERXCFG`) now uses the same `QuickJS` as `configmgr`. ([#684](https://github.com/zowe/zowe-common-c/pull/684))
- `configmgr` and the `REXX configmgr` build take `QuickJS` from `zowe/quickjs-portable` staging, the Open Mainframe Project home of the `z/OS` port, instead of a personal fork; the `configmgr` build scripts now label the engine `2024-01-13`, which is what they have built since March, instead of 2021-03-27. ([#695](https://github.com/zowe/zowe-common-c/pull/695))


### ZSS

:::warning Breaking change

The built-in ZIS services now perform SAF authorization checks by default. ([#852](https://github.com/zowe/zss/pull/852))

With the exception of the authentication (`AUTH`) service, the following services now require access to a profile in the `FACILITY` class. Callers without access are refused, so features that depend on these services can stop working until you grant access.

| Service | `FACILITY` profile | Access required | PARMLIB switch to disable |
|-|-|-|-|
| Network management | `ZWES.IS.SRV.NWM` | `READ` | `ZWES.SRV.NWM.SAF` |
| Snarfer | `ZWES.IS.SRV.SNARFER` | `READ` | `ZWES.SRV.SNARFER.SAF` |
| User profiles | `ZWES.IS.SRV.SM.USRPROF` | `READ` | `ZWES.SRV.SM.USRPROF.SAF` |
| General resource profiles | `ZWES.IS.SRV.SM.GENPROF` | `READ` | `ZWES.SRV.SM.GENPROF.SAF` |
| General resource access lists | `ZWES.IS.SRV.SM.GENACL` | `READ` | `ZWES.SRV.SM.GENACL.SAF` |
| General resource profile administration | `ZWES.IS.SRV.SM.GENADM` | `UPDATE` | `ZWES.SRV.SM.GENADM.SAF` |
| Group profiles | `ZWES.IS.SRV.SM.GRPPROF` | `READ` | `ZWES.SRV.SM.GRPPROF.SAF` |
| Group access lists | `ZWES.IS.SRV.SM.GRPACL` | `READ` | `ZWES.SRV.SM.GRPACL.SAF` |
| Group administration | `ZWES.IS.SRV.SM.GRPADM` | `UPDATE` | `ZWES.SRV.SM.GRPADM.SAF` |
| Authentication (`AUTH`) | `ZWES.IS.SRV.AUTH` | `UPDATE` | `ZWES.SRV.AUTH.SAF` (the check is off by default; set to `ON` to enable) |

**Required action:**

Define the profiles and permit the appropriate users before you upgrade, or disable the check for individual services by setting the PARMLIB switch to `OFF`. For example:

```
RDEFINE FACILITY ZWES.IS.SRV.NWM UACC(NONE)
PERMIT ZWES.IS.SRV.NWM CLASS(FACILITY) ID(<userid>) ACCESS(READ)
SETROPTS RACLIST(FACILITY) REFRESH
```

:::

- ZSS is now built with the same `QuickJS` engine as `configmgr`, from `zowe/quickjs-portable` staging (the 2024-01-13 port), instead of the 2021-03-27 engine from `joenemo/quickjs-portable`; `build_zss.sh` and `build_zss64.sh` add the `libbf` big-number sources that engine needs. ([#875](https://github.com/zowe/zss/pull/875))
-	Updated ZSS startup to use the HA instance’s merged configuration, so instance-specific settings such as ports are honored while non-HA startup continues using the global configuration. ([#826](https://github.com/zowe/zss/pull/826))
-	Added active PC caller tracking so shutdown returns RC 30 to new callers, waits for in-flight callers before freeing resources, and reports the caller count, preventing `ABENDs` during termination. ([#569](https://github.com/zowe/zowe-common-c/pull/569))
-	Added per-service `READ/UPDATE SAF` checks for built-in ZIS services, letting administrators grant only the required access; checks default to ON except for `AUTH` and can be disabled individually through `PARMLIB`. ([#852](https://github.com/zowe/zss/pull/852))
- `test-support/` now adds shared infrastructure for testing ZSS server behaviour: a standalone test `ZSS` and a private test `ZIS` that a developer can build, start, drive and tear down under their own userid, with no APIML, app-server, launcher or systems programmer involved, plus a comparison driver that runs any test against two builds and proves which one answered. It is TypeScript with a single shell bootstrap that finds node and builds it. ZIS matters for any authenticated test and not only privileged services, because `safAuthenticate()` in an `APF_AUTHORIZED=0` build verifies passwords through `zisCheckUsernameAndPassword`. Nothing here is compiled into or shipped with ZSS. ([#891](https://github.com/zowe/zss/pull/891))
-	Added `charset-name` support for `sourceEncoding` and `targetEncoding` on `/unixfile/contents PUT`, so callers can specify encodings by name or decimal `CCSID` when uploading files. ([#593](https://github.com/zowe/zss/issues/593))
-	Added support for `STRICT` and `NONSTRICT` `zowe.verifyCertificates` modes in `ZSS`. `STRICT` verifies certificate trust and hostname, while `NONSTRICT` verifies trust only; unsupported `DISABLED` falls back to `NONSTRICT` with a log message. ([#873](https://github.com/zowe/zss/pull/873))


### Basic TN3270 Display Emulator

-	Updated the terminal status bar to show `Connection forbidden` when the server blocks a host via an allowlist, so users can distinguish an access restriction from a generic WebSocket error. ([#113](https://github.com/zowe/tn3270-ng2/pull/113), [#118](https://github.com/zowe/tn3270-ng2/pull/118))

### Basic VT Terminal Emulator

-	Updated the terminal status bar to show `Connection forbidden` when the server blocks a host or port via an allowlist, so users can distinguish an access restriction from a generic WebSocket error. ([#83](https://github.com/zowe/vt-ng2/pull/83), [#89](https://github.com/zowe/vt-ng2/pull/89))

### IP Explorer

:::warning Breaking change

IP Explorer now runs network management (NWM) requests under the identity of the signed-in user instead of the Zowe server's identity. ([#56](https://github.com/zowe/explorer-ip/pull/56))

Previously, every connection, listener, port, and TCP/IP stack query was issued as the Zowe server started task, so any authenticated Desktop user could view all TCP/IP network information regardless of their own authority. Now, z/OS Communications Server and the optional ZIS `ZWES.IS.SRV.NWM` check authorize each request against the individual user. Users who previously relied on the server's authority see errors or empty results in IP Explorer until they are permitted.

**Required action:**

Permit each user who needs IP Explorer to the `EZB.NETMGMT.<sysname>.<tcpname>.*` profiles in the `SERVAUTH` class for each TCP/IP stack they need to view. If the ZIS network management service SAF check is enabled, also permit the user to the `ZWES.IS.SRV.NWM` profile in the `FACILITY` class.

:::



## Bug fixes

Zowe server Version 3.6.0 contains the bug fixes that are described in the following topics.

### Zowe API Mediation Layer

#### Security

* Added a content security policy to the API Catalog for enhanced security. ([#4926](https://github.com/zowe/api-layer/issues/4926))
* Updated the default content security policy. ([#4964](https://github.com/zowe/api-layer/issues/4964))
* Made fetch metadata validation more restrictive. ([#4908](https://github.com/zowe/api-layer/issues/4908))
* Forced HSTS to be enabled. ([#4802](https://github.com/zowe/api-layer/issues/4802))
* Set frame options to same origin. ([#4799](https://github.com/zowe/api-layer/issues/4799))
* HTTP requests are now redirected to HTTPS. ([#5036](https://github.com/zowe/api-layer/issues/5036))
* Sanitized the OIDC `returnUrl` to prevent open redirects. ([#4813](https://github.com/zowe/api-layer/issues/4813))
* Fixed the sanitization of HTML code that is injected into the API Catalog web UI. ([#5027](https://github.com/zowe/api-layer/issues/5027))
* Removed unverified LTPA token extraction paths. ([#4816](https://github.com/zowe/api-layer/issues/4816))
* JSON Web Tokens (JWT) are now passed as a header rather than as a request parameter. ([#4818](https://github.com/zowe/api-layer/issues/4818))
* The full JWT is no longer shown in debug messages. ([#5024](https://github.com/zowe/api-layer/issues/5024))
* Passwords are now masked in `toString` methods. ([#4992](https://github.com/zowe/api-layer/issues/4992))
* Eureka credentials are now verified in constant time. ([#4831](https://github.com/zowe/api-layer/issues/4831))
* Basic authentication is now required for `/eureka` when TLS validation is disabled. ([#4734](https://github.com/zowe/api-layer/issues/4734))
* Explicit SnakeYAML constructors are now used for security. ([#4786](https://github.com/zowe/api-layer/issues/4786))
* Updated `markdown-it` to 14.3.0 and `linkify-it` to 5.0.2 to address CVE-2026-48988 and CVE-2026-59887. ([#4875](https://github.com/zowe/api-layer/issues/4875))
* Fixed the security rule in the Caching Service when certificate validation is relaxed. ([#4632](https://github.com/zowe/api-layer/issues/4632))
* Items are now cached only when they come from a trusted proxy. ([#4651](https://github.com/zowe/api-layer/issues/4651))
* The relaxed firewall is now used only for routed requests. ([#4643](https://github.com/zowe/api-layer/issues/4643))
* Added negative tests for the SAF resource check. ([#4889](https://github.com/zowe/api-layer/issues/4889))

#### Allowlists and registration validation

* Added port validation to the allowed domains list. ([#4934](https://github.com/zowe/api-layer/issues/4934))
* Added a default allowlist. ([#4692](https://github.com/zowe/api-layer/issues/4692))
* Added the Broadcom TechDocs domain to the default allowlist. ([#4730](https://github.com/zowe/api-layer/issues/4730))
* Loopback and local addresses are no longer automatically allowed. ([#4892](https://github.com/zowe/api-layer/issues/4892))
* Local IP addresses are now allowed during validation of an onboarding service. ([#4887](https://github.com/zowe/api-layer/issues/4887))
* Added validation of the hostname of a registered service against the allowed list. ([#4833](https://github.com/zowe/api-layer/issues/4833))
* Added validation of the IP address of a registered service against the allowed list. ([#4837](https://github.com/zowe/api-layer/issues/4837))
* Added scheme validation to registration metadata. ([#4835](https://github.com/zowe/api-layer/issues/4835))
* Fixed metadata validation on intermediate segments. ([#4915](https://github.com/zowe/api-layer/issues/4915))
* The API Catalog now validates metadata as well. ([#4922](https://github.com/zowe/api-layer/issues/4922))
* Fixed handling of the metadata validation exception. ([#4888](https://github.com/zowe/api-layer/issues/4888))
* Added a debug message for when registration to the Discovery Service is not allowed. ([#5009](https://github.com/zowe/api-layer/issues/5009))

#### Authentication and CORS

* Added a CSRF token header when one is available. ([#4675](https://github.com/zowe/api-layer/issues/4675))
* Changed the behavior when CORS is disabled. ([#4848](https://github.com/zowe/api-layer/issues/4848))
* Fixed the CORS defaults. ([#4758](https://github.com/zowe/api-layer/issues/4758))
* Restored the default for allow credentials to `true`. ([#4872](https://github.com/zowe/api-layer/issues/4872))
* Improved handling of personal access tokens (PAT). ([#4971](https://github.com/zowe/api-layer/issues/4971))
* Fixed handling of OIDC errors. ([#5018](https://github.com/zowe/api-layer/issues/5018))
* Added a retry for authentication calls routed through the Gateway. ([#4899](https://github.com/zowe/api-layer/issues/4899))
* Added a z/OSMF retry during authentication. ([#4928](https://github.com/zowe/api-layer/issues/4928))
* Added support for both `zOSMF` and `zosmf` as the property name. ([#4903](https://github.com/zowe/api-layer/issues/4903))

#### Infinispan, Eureka, and high availability

* Fixed an Infinispan issue in high availability on Java 21 and later, auto-constructed the initial hosts, and made Infinispan configurable. ([#4731](https://github.com/zowe/api-layer/issues/4731))
* Added recovery from a corrupted Infinispan global state. ([#4827](https://github.com/zowe/api-layer/issues/4827))
* Added a log message for when an Infinispan exception occurs because the cache is corrupted. ([#4867](https://github.com/zowe/api-layer/issues/4867))
* Fixed the caching storage mode validation for the modulith and the Caching Service so that an empty key ring password is accepted. ([#4805](https://github.com/zowe/api-layer/issues/4805))
* Fixed an issue with Eureka replicas when using AT-TLS with high availability. ([#4628](https://github.com/zowe/api-layer/issues/4628))
* Eureka peer communication now uses a host verifier based on the configuration. ([#4633](https://github.com/zowe/api-layer/issues/4633))
* Peer read timeouts are now escalated after the maximum number of retries. ([#4780](https://github.com/zowe/api-layer/issues/4780))
* Stale client connections are now closed when the z/OS TCP/IP stack restarts. ([#4792](https://github.com/zowe/api-layer/issues/4792))
* The Eureka wrapper now calls the correct method. ([#4952](https://github.com/zowe/api-layer/issues/4952))
* Added a check for null entries in the Eureka properties. ([#4829](https://github.com/zowe/api-layer/issues/4829))
* The Eureka client now falls back to native IP address discovery when the IP address is not set. ([#4873](https://github.com/zowe/api-layer/issues/4873))
* Fixed a deadlock that could occur during static registration of services. ([#4657](https://github.com/zowe/api-layer/issues/4657))
* The shared connection manager is now used. ([#4883](https://github.com/zowe/api-layer/issues/4883))
* Turbo filters now run only when they are required. ([#4909](https://github.com/zowe/api-layer/issues/4909))

#### Logging and diagnostics

* Added `reason` and `action` fields to 10 log messages. ([#4745](https://github.com/zowe/api-layer/issues/4745))
* Fixed missing OpenTelemetry logs at the info level. ([#4955](https://github.com/zowe/api-layer/issues/4955))
* Reduced logging of conformance criteria violations. ([#4627](https://github.com/zowe/api-layer/issues/4627))

#### API Catalog and other fixes

* Fixed the API Catalog Vite dev server and added HTTPS support. ([#4851](https://github.com/zowe/api-layer/issues/4851))
* Ensured safe behavior when using `BASE` within Vite. ([#4788](https://github.com/zowe/api-layer/issues/4788))
* Removed the tile fields from the onboarding wizard in the API Catalog UI. ([#4987](https://github.com/zowe/api-layer/issues/4987))
* Added support for wildcards in the SAN during certificate validation by the certificate analyzer. ([#4676](https://github.com/zowe/api-layer/issues/4676))
* Added support for Java 21 by removing the encoding setting. ([#4659](https://github.com/zowe/api-layer/issues/4659))
* Added a check for whether a directory exists. ([#4615](https://github.com/zowe/api-layer/issues/4615))
* Replaced the string matcher with a pattern. ([#4897](https://github.com/zowe/api-layer/issues/4897))

### Zowe installation and packaging

- Updated `zwe` to create command log files with `0640` permissions, allowing the owner to read and write and the group to read, while preventing access by others. ([#4807](https://github.com/zowe/zowe-install-packaging/pull/4807))
- Updated `zwe validate certificate` to load the SAF key ring URL handlers on IBM Java 17 and 21, preventing `MalformedURLException: unknown protocol: safkeyring` when validating certificates stored in SAF key rings. ([#4795](https://github.com/zowe/zowe-install-packaging/pull/4795))
- Fixed the zwe certificate, migrate, and configuration commands to no longer expose passwords in process arguments, console output, or logs. ([#4883](https://github.com/zowe/zowe-install-packaging/pull/4883))
- Improved RACF sample job security permissions to protect Zowe data sets from unauthorized access. ([#4879](https://github.com/zowe/zowe-install-packaging/pull/4879))
- Corrected the `cli.js` script path in the ZIS register `index.sh` files (`zis`, `zis/loadlib`, `zis/parmlib`) so each points to its own command directory instead of the non-existent `install/zis-plugin/cli.js`. ([#4917](https://github.com/zowe/zowe-install-packaging/pull/4917))
- Allow dynamic zFS expansion for STC group in RACF, TSS and ACF2 ([#4916](https://github.com/zowe/zowe-install-packaging/pull/4916)), ([#4882](https://github.com/zowe/zowe-install-packaging/pull/4882)), ([#4886](https://github.com/zowe/zowe-install-packaging/pull/4886))

#### Zowe Launcher
- Fixed Launcher startup to load `zowe.sysMessages` only after configuration validation, so unvalidated message settings are not applied. ([#208](https://github.com/zowe/launcher/pull/208))
- Added a bounds check when building the component list, preventing names from being truncated and displayed incorrectly after the list exceeds its buffer capacity. ([#195](https://github.com/zowe/launcher/pull/195))


### Zowe Application Framework

### Zlux Editor
-	Fixed Editor tabs to show the correct file content when you switch between them. ([#410](https://github.com/zowe/zlux-editor/pull/410))
-	Improved editor security by removing runtime code evaluation from menu actions. ([#401](https://github.com/zowe/zlux-editor/pull/401))
-	Fixed LSP settings to reject unencrypted WebSocket URLs, helping protect language-server traffic. ([#400](https://github.com/zowe/zlux-editor/pull/400))
-	Fixed `Open in new tab` and `Copy permalink` to open the intended file or dataset, even when its name contains special characters. ([#396](https://github.com/zowe/zlux-editor/pull/396))
-	Removed internal hostnames from the editor bundle, protecting details of the internal infrastructure from exposure. ([#398](https://github.com/zowe/zlux-editor/pull/398))
-	Prevented editor URL formatting from disrupting other zLUX plugins. ([#397](https://github.com/zowe/zlux-editor/pull/397))
-	Fixed overlapping dialog input labels, making fields easier to read. ([#387](https://github.com/zowe/zlux-editor/pull/387))

### Zlux App Manager

#### Security
-	Removed the vulnerable browser app to prevent its proxy from making unauthorized requests to internal services. ([#722](https://github.com/zowe/zlux-app-manager/pull/722))
-	Fixed the iframe bridge to check each message’s sender and origin, blocking untrusted windows from accessing Zowe APIs. ([#727](https://github.com/zowe/zlux-app-manager/pull/727))
-	Fixed iframe message checks to accept messages only from the desktop and send them only to its origin, protecting Zowe APIs from untrusted windows. ([#732](https://github.com/zowe/zlux-app-manager/pull/732))
-	Fixed iframe mode checks so plugins hosted on another origin can load without browser errors. ([#732](https://github.com/zowe/zlux-app-manager/pull/732))
- Fixed iframe applications to be framed with a restricted capability set. The applications cannot redirect the desktop or see its full URL but retain the capabilities they need. ([#733](https://github.com/zowe/zlux-app-manager/pull/733))

#### Allowlists and registration validation
- Security: The browser-preferences dataservice now only sets an allowlist of preference cookies (language and locale). Preference cookies are now set with `secure` (over HTTPS) and `sameSite=strict`, and oversized values are rejected. ([#729](https://github.com/zowe/zlux-app-manager/pull/729))

### Zlux App Server
-	Startup logs no longer reveal the names of sensitive environment variables. ([#390](https://github.com/zowe/zlux-app-server/pull/390))
-	TN3270 terminals now default to port 992 with TLS, enabling secure connections without manual configuration. ([#387](https://github.com/zowe/zlux-app-server/pull/387))

#### Security
-	APIML registration values can no longer trigger unintended shell commands during substitution. ([#403](https://github.com/zowe/zlux-app-server/pull/403))
-	Startup logs no longer expose passwords, passphrases, or secrets from configuration or sensitive command-line arguments. ([#399](https://github.com/zowe/zlux-app-server/pull/399))

### Zlux Server Framework
- Fixed an authentication gap that could allow unauthenticated access to external plugin services. ([#715](https://github.com/zowe/zlux-server-framework/pull/715))
- Removed the unauthenticated `/server/proxies` endpoint, which has been replaced with the `/server/environment` values. This fixed an information exposure that allowed unauthenticated users to retrieve the ZSS hostname and port. ([#703](https://github.com/zowe/zlux-server-framework/pull/703))

#### Security
- Improved how the server derives its internal secrets, so that unpredictable values are always used. ([#718](https://github.com/zowe/zlux-server-framework/pull/718))
- Kept insecure, development-only authentication plugins such as `trivial-auth` and `internal-auth` authentication  out of production distributions to reduce exposure to known vulnerabilities. ([#700](https://github.com/zowe/zlux-server-framework/pull/700))
- Removed the obsolete encryption wrapper so users can migrate to supported `Node.js` crypto APIs and avoid compatibility issues with newer `Node.js` versions. ([#705](https://github.com/zowe/zlux-server-framework/pull/705))



### Zowe Common C

- Fixed z/OS IPv4 host lookups to handle failures and empty address lists safely, preventing invalid memory access and improving socket trace diagnostics. ([#548](https://github.com/zowe/zowe-common-c/pull/548))
-	Fixed dataset cleanup so callers can safely release entries early without risking memory corruption on z/OS or freeing those entries again. ([#721](https://github.com/zowe/zowe-common-c/issues/721))
- `tlsInit()` now disables GSKit's session ID/ticket cache (`GSK_V3_SIDCACHE_SIZE=0`). Without this, a TLS 1.3 client on some z/OS releases sends a `ClientHello` that certain TLS 1.3 peers (e.g. api-layer on Java 17) mishandle, causing subsequent reads to fail with an SSL protocol violation. For example, `ZSS` failed to fetch the `JWKS` from the APIML Gateway. [(#719)](https://github.com/zowe/zowe-common-c/issues/719)
- Fixed the overlong-key warning on z/OS so administrators can identify and correct the YAML key that exceeded the limit. ([#671](https://github.com/zowe/zowe-common-c/issues/671))
- Fixed `Base64` uploads to return an HTTP error when memory is unavailable, preventing memory corruption on z/OS and clearly reporting the failure. ([#642](https://github.com/zowe/zowe-common-c/issues/642))
- Fixed script evaluation to report `cannot allocate the evaluation heap` when memory runs out, preventing crashes and memory corruption. ([#685](https://github.com/zowe/zowe-common-c/issues/685))
- Fixed `configmgr` startup to report “cannot allocate the logging context” and exit cleanly when memory is unavailable, instead of crashing or corrupting memory. ([#686](https://github.com/zowe/zowe-common-c/issues/686))
-	Fixed `ZSS` startup diagnostics for ICSF random-number failures to report meaningful error codes and log the CSFRNG error details, helping administrators identify issues such as missing `CSFRNG` access or why the server failed to start. ([#810](https://github.com/zowe/zss/issues/810))
-	Fixed `Base64` uploads to correctly size decode buffers for large payloads, preventing buffer overruns that could corrupt memory or crash the server. ([#641](https://github.com/zowe/zowe-common-c/issues/641))
-	Fixed the Linux configmgr build so developers can compile and run the CLI again. ([#694](https://github.com/zowe/zowe-common-c/issues/694))
-	Fixed `component-level` logging on Linux so configured log levels affect only the intended component and its children, preventing unrelated Zowe components from producing excessive trace logs. ([#668](https://github.com/zowe/zowe-common-c/issues/668))
-	Fixed `configmgr -script` to report top-level script errors and exit with `ZCFG_EVAL_FAILURE` instead of `0`, so automation can detect failed scripts rather than treating them as successful. ([#585](https://github.com/zowe/zowe-common-c/issues/585)) ([#3639](https://github.com/zowe/zowe-install-packaging/issues/3639))
- Fixed character translation in `Open XL` builds to prevent crashes and unexpected behavior caused by incorrect register handling. ([#644](https://github.com/zowe/zowe-common-c/issues/644))
-	Fixed `enum` and `const` validation messages to show the correct expected type, helping users diagnose configuration errors instead of being misled by `integer`. ([#563](https://github.com/zowe/zowe-common-c/issues/563))
-	Fixed `cfgSetConfigPath()` so a new configuration path replaces the previous one, preventing stale settings from being merged and array values from being duplicated when configuration loads. ([#571](https://github.com/zowe/zowe-common-c/issues/571))
-	Fixed embedded JavaScript startup on z/OS to require key 8 problem state and reject SRB, cross-memory, or lock-held callers, reporting setup failures instead of proceeding with an invalid runtime. ([#674](https://github.com/zowe/zowe-common-c/pull/674))
-	Fixed embedded JavaScript `console.log()` to print long messages without truncation, use less memory for typical short messages, and raise an out-of-memory error if a large-message buffer cannot be allocated. ([#716](https://github.com/zowe/zowe-common-c/issues/716))
-	Fixed `SHA-256` hashing through `ICSF` so applications can generate `SHA-256` digests instead of failing with an invalid rule-array error. ([#594](https://github.com/zowe/zowe-common-c/issues/594))
-	Fixed `ICSF` digest buffer sizing so `SHA-384` and `SHA-512` hashes can be generated without buffer overflows or memory corruption. ([#594](https://github.com/zowe/zowe-common-c/issues/594))
-	Fixed logging component-ID traversal to prevent an out-of-bounds memory read on every call on little-endian systems, avoiding undefined behavior. ([#667](https://github.com/zowe/zowe-common-c/pull/667))
-	Fixed this non-z/OS linking failure by implementing the missing `POSIX` inode and device-ID accessors and the Windows device-ID accessor, allowing file-identity operations such as `ETag` generation to link successfully. ([#666](https://github.com/zowe/zowe-common-c/pull/666))
- Fixed `directoryMakeDirectoryRecursive()` so that it now publishes the required size of its path-out buffer as `USS_MKDIR_PATH_BUFFER_SIZE` and rejects a `messageLength` below it, returning `-1` before anything is created. ([#655](https://github.com/zowe/zowe-common-c/pull/655))
-	Fixed recursive directory creation to support valid USS paths up to 1,023 characters and reject only longer paths, preventing the buffer overrun and `0C4 ABEND` that occurred above 255 characters. ([#655](https://github.com/zowe/zowe-common-c/pull/655))
-	Fixed recursive directory copying and deletion to now operate on symbolic links themselves instead of following them. Now, the symbolic links themselves are copied or deleted. Previously, during recursive directory copying or deletion, the program followed symbolic links to operate on the actual files they pointed to. ([#643](https://github.com/zowe/zowe-common-c/pull/643))
-	Fixed a buffer overflow issue in directory-related APIs that, in rare cases, caused incorrect directory listing. ([#643](https://github.com/zowe/zowe-common-c/pull/643))
-	Fixed duplicate `YAML` key handling so configmgr and the launcher use the same configuration: the first value is kept with a warning, preventing silent value changes or template-evaluation failures. ([#581](https://github.com/zowe/zowe-common-c/issues/581))
-	Fixed `configmgr` to run pending JavaScript signal handlers, timers, and Promise jobs after script evaluation, enabling graceful `SIGTERM` shutdown without changing synchronous scripts. ([#631](https://github.com/zowe/zowe-common-c/pull/631))
-	Fixed URI parsing to return HTTP 414 for oversized requests, preventing buffer overflows and giving clients a clear error. ([#597](https://github.com/zowe/zowe-common-c/issues/597))
-	Fixed XML parsing and error reporting to safely handle long messages, excessive nesting, and EOF in comments, preventing buffer overflows, out-of-bounds access, and crashes. ([#598](https://github.com/zowe/zowe-common-c/pull/598))
-	Fixed `configmgr` checks for schema and configuration paths so missing, empty, or invalid inputs report errors instead of causing an `ABEND`. ([#553](https://github.com/zowe/zowe-common-c/pull/553))
-	Fixed `zosResolveSymbol()` to read only the specified symbol-name length, preventing ABENDs caused by overreading. ([#626](https://github.com/zowe/zowe-common-c/pull/626))
-	Fixed 64-bit ZSS recovery so service-handler `ABENDs` are logged as averted, keeping the server process running instead of crashing. ([#622](https://github.com/zowe/zowe-common-c/issues/622))
-	Fixed `z/OS /unixfile` target-encoding selection to follow the caller-specified or file-tagged source CCSID, preserving non-Latin-1 characters by returning UTF-8 for multibyte sources while retaining ISO-8859-1 for single-byte sources. ([#592](https://github.com/zowe/zowe-common-c/issues/592))
-	Fixed `/unixfile` charset conversion so multibyte characters are handled across reads, unmappable characters are substituted instead of aborting, and ISO-8859-1 files no longer produce empty or truncated responses on z/OS. ([#828](https://github.com/zowe/zss/issues/828))
-	Fixed `/unixfile` charset handling, including Open XL routing, so unsupported forced conversions return HTTP 400 before the response starts, unconvertible tagged files fall back to raw bytes with a warning, and supported streaming conversions return complete data without truncation. ([#630](https://github.com/zowe/zowe-common-c/pull/630))
-	Fixed Open XL (`ibm-clang64`) charset conversion so text- and mixed-conversion file downloads return complete, correct contents, including multibyte and streamed data, with `checksums` matching the source files. ([#828](https://github.com/zowe/zss/issues/828))
-	Fixed this CSI memory leak and entry-buffer sizing issue so repeated dataset searches release allocated memory correctly and return entries without memory-management errors. ([#711](https://github.com/zowe/zowe-common-c/pull/711)) ([#712](https://github.com/zowe/zowe-common-c/pull/712))
- Fixed `JSON` responses being truncated by unmappable characters, allowing output to continue and keeping the response valid. ([#675](https://github.com/zowe/zowe-common-c/pull/675))


### ZSS

-	Fixed `ZSS` startup to stop with a `SEVERE` error when the configuration manager cannot be created, preventing startup from continuing in an invalid state and failing unpredictably later. ([#868](https://github.com/zowe/zss/issues/868))
-	Added `null`, `length`, and `JSON-object` checks across `ZSS` services so empty or invalid authentication requests return `HTTP 400`, while other services reject missing request bodies instead of parsing them unsafely. ([#836](https://github.com/zowe/zss/pull/836))
-	Fixed `/ras/traceLevel` to return `HTTP 400` (Bad Request) when a component name has no registered plugin data service, preventing crashes or misleading invalid-ID errors. ([#890](https://github.com/zowe/zss/issues/890))
-	Secured `/ras/traceLevel` with `app-server-compatible`, per-method `SAF READ` checks so only authorized users can view or change server log levels, preventing unauthorized `FINEST` logging that could expose sensitive data or degrade performance; requests return `HTTP 400` when `RBAC` is off, `HTTP 403` when access is denied or no profile permits it, and `HTTP 500` when authorization cannot be determined. ([#855](https://github.com/zowe/zss/issues/855))
-	Fixed memory leaks in data set operations by releasing CSI result sets and parameter blocks after use, preventing memory from accumulating across requests. ([#888](https://github.com/zowe/zss/pull/888))
-	Fixed dataset streaming so records with unmappable characters are blanked and later records still appear in the response, while 100 consecutive conversion failures stop the stream with a warning instead of consuming CPU indefinitely. ([#867](https://github.com/zowe/zss/pull/867))


### Basic TN3270 Display Emulator

-	Fixed `security-option` handling so only explicit telnet selects an unencrypted connection; unknown or invalid values now default to TLS, preventing accidental plaintext connections. ([#109](https://github.com/zowe/tn3270-ng2/pull/109))
-	Fixed `debug` logging to record only prompt lengths, keeping potentially sensitive prompt values out of logs while retaining length information for troubleshooting. ([#107](https://github.com/zowe/tn3270-ng2/pull/107))
-	Fixed the default `TN3270` connection settings to use TLS on port `992` instead of unencrypted Telnet on port `23`, so users connect securely without manual configuration. ([#111](https://github.com/zowe/tn3270-ng2/pull/111))


### IP Explorer

-	Fixed log injection in the IP Explorer data service by removing control characters from query-string filter values before they are written to the log, preventing crafted requests from forging log entries. ([#55](https://github.com/zowe/explorer-ip/pull/55))
-	Fixed a NULL-pointer dereference in the ports query that occurred when the reserved name filter was not specified. ([#59](https://github.com/zowe/explorer-ip/pull/59))

### Vulnerabilities fixed

Zowe discloses fixed vulnerabilities in a timely manner giving you sufficient time to plan your upgrades. Zowe does not disclose the vulnerabilities fixed in the latest release as we respect the need for at least 45 days to decide when and how you upgrade Zowe. When a new release is published, Zowe publishes the vulnerabilities fixed in the previous release. For more information about the Zowe security policy, see the [Security page](https://www.zowe.org/security.html) on the Zowe website.

The following security issues were fixed by the Zowe security group in version 3.5:

- CVE-2025-66412
- CVE-2026-22610
- BDSA-2025-40344
- BDSA-2026-0384 (CVE-2026-22610)
- CVE-2025-48976 (BDSA-2025-5248)
- CVE-2025-58754 (BDSA-2025-11547)
- BDSA-2025-5572
- BDSA-2025-27523
- CVE-2025-67735 (BDSA-2025-62789)
- CVE-2025-12816 (BDSA-2025-34467)
- CVE-2025-66030 (BDSA-2025-35153)
- CVE-2025-66031 (BDSA-2025-35154)
- CVE-2025-15284 (BDSA-2025-87749)
- CVE-2026-22036 (BDSA-2026-0521)
- CVE-2025-12758 (BDSA-2025-35151)



### Exploitability in the Zowe codebase — 48 advisories fixed in release 3.5.0

Validated 2026-12-01. Method: `exploitability-method.md`. Checklist: `cves-exploitability.md`. Records: `results/exploit-ledger.jsonl`.
Judged against the release that contained the vulnerable artifact — api-layer `v3.4.10` (Zowe 3.4.0) and zlx-server-framework `v3.4.0` — with a note on whether the path still exists in 3.5.19.

#### Result

**1 of 48 is exploitable: CVE-2026-24880.** 47 have no attacker-reachable path in the shipped code. 0 unclear.

| blocker category | count |
|---|---|
| the vulnerable class/module is not packaged | 10 |
| config/feature Zowe never enables | 17 |
| Netty is client-only — no inbound pipeline exists | 13 |
| no remote input reaches the code (local keystore, trusted peer) | 4 |
| no reachable consumer/sink for the vulnerable parser | 2 |
| needs a malicious or compromised onboarded service | 1 |
| **exploitable** | **1** |

#### The one exploitable advisory

**CVE-2026-24880 — Tomcat invalid chunk-extension request smuggling (Tomcat 10.1.0-M1 … 10.1.52; 3.4.0 shipped 10.1.49).**

- Path: unauthenticated HTTP/1.1 request with `Transfer-Encoding: chunked` to any gateway route (`/gateway/api/v1/auth/login` is enough). The chunk-size line carries extension bytes 10.1.49 accepts while only counting extension length; a hop that parses chunk-ext strictly frames the message differently and the attacker's trailing bytes become the prefix of the next request on the reused connection.
- Verified independently: 10.1.49 `ChunkedInputFilter` carries `parsingExtension`/`extensionSize` and **no** `ChunkExtension` class; 10.1.54 replaces them with `org.apache.tomcat.util.http.parser.ChunkExtension` + `extensionState`. Mechanism confirmed, not just the version range.
- No configuration needed: chunked bodies are accepted by default by the Tomcat NIO connector; APIML installs no connector filter and sets no relaxation.
- **Caveat that keeps it at medium confidence:** the smuggling *impact* needs a front end in front of the gateway that frames chunk extensions differently (a reverse proxy / LB). A direct client→gateway connection can only poison its own connection. The code path is genuinely exercised either way, which is why this is `yes` and not `unclear`.

#### What the 47 "no" verdicts rest on

- **Not packaged (10)** — the vulnerable class is not in the artifact at all: `BDSA-2026-8087, BDSA-2026-8091, BDSA-2026-8092, BDSA-2026-9430, CVE-2025-58754, CVE-2026-29146, CVE-2026-33701, CVE-2026-34486, CVE-2026-34487, CVE-2026-34500`. The strongest form of "no": e.g. `org/apache/catalina/tribes/**` has zero entries in `tomcat-embed-core-10.1.49.jar`, so every EncryptInterceptor/Kubernetes-membership advisory is moot regardless of version; `netty-codec-redis` and `spring-boot-devtools`, `spring-rabbit`, the Cassandra driver and the OTel RMI module are absent from both shipped bundles.
- **Config never enabled (17)** — the code is there but the enabling switch is not, and Zowe never sets it: OCSP/revocation checking (no `ocsp*` property anywhere), access-log valves (no valve installed at all), session persistence, `spring.pid.file`, `${random.*}` secrets, JdbcOneTimeTokenService (no DataSource in the repo), NimbusJwtDecoder (ZAAS parses JWTs with nimbus-jose-jwt/jose4j), one-time-token and DaoAuthenticationProvider paths, file:/resource-chain static handling, OTEL propagator (`otel.sdk.disabled=true` in every service's yml *and* start.sh), CMS/composite signature verification, FrodoKEM, BC's LDAP cert store, logback config reload.
- **Netty client-only (13)** — APIML has no Netty server: `spring-boot-starter-reactor-netty` is excluded at `gateway-service/build.gradle:63`, and `spring.main.web-application-type=reactive` is served by **Tomcat** (`TomcatReactiveWebServerFactory`). Inbound HTTP framing is Tomcat's Coyote parser, so no Netty decoder ever sees client bytes. Two extra confirmations: the outbound client is pinned to `DefaultAddressResolverGroup.INSTANCE` (no netty DNS resolver), and no outbound proxy is configured (no CONNECT path).
- **No remote input (4)** — node-forge ×3 and undici: forge only parses the admin-configured keystore at boot (`lib/util.js:281`), and zlx uses undici `Client.request`, not `fetch`, against the configured APIML caching service with TLS verification.
- **No reachable consumer/sink (2)** — Spring WebFlux multipart reader (SCG streams raw bodies, no multipart consumer) and Thymeleaf SSTI (no template-source injection; a probe on 3.1.3.RELEASE confirms values are never re-parsed as expressions, and `T(java.lang.Runtime)` is ACL-blocked).
- **Needs a malicious backend (1)** — BDSA-2026-9440 (Netty 1xx response mispairing): the HttpClientCodec path is real, but the trigger is an onboarded service answering with crafted informational responses, i.e. service-registration access, not an unauthenticated remote position.

#### Where this disagrees with the ticket triage

| advisory | ticket said | code says | why |
|---|---|---|---|
| BDSA-2026-7597 (Spring WebFlux multipart DoS) | "exploitable, no mitigation, upgrade only" | no | Spring Cloud Gateway proxies the raw body; no WebFlux handler in APIML consumes multipart, so `MultipartHttpMessageReader` never runs |
| CVE-2026-1225 (logback 1.5.21) | exploitable (no n/e label) | no | trigger is the logger configuration file — needs local write access plus a restart; `scan="true"` is not set, so no reload path exists |
| BDSA-2026-2347 (Tomcat client-cert/SNI) | exploitable on one ticket, unknown on the other | no | advisory excludes apps that enforce cert auth at the application layer (APIML does), and there is no second SSLHostConfig; every service uses `clientAuth=want` with one `_default_` host config |
| BDSA-2026-8089 (`${random.*}` PRNG) | potentially vulnerable | no | no property in the repo resolves a `random.*` placeholder; secrets come from keystores |
| BDSA-2026-7218 (BouncyCastle composite signature) | not-exploitable / potential | no | only `JcaPEMWriter` is used — no `ContentVerifierProvider`, no CMS parsing |
| CVE-2026-24880 (Tomcat chunk-ext smuggling) | exploitable | **yes** | agrees; independently re-verified at bytecode level |

#### Limits

A `no` means "no path in the code as shipped in 3.4.0, given the configuration Zowe sets". It is not a claim that the code is safe forever: enabling any of those switches later (OCSP, access logging, session persistence, an OTEL propagator, a Netty-based server) would reopen the corresponding advisory. The `reachable_in_3_5` field on each record says whether the 3.5 line changed the picture — for the node-forge/undici/WebFlux items the call site is unchanged, so the `no` rests on the same reasoning there.

#### Per-advisory table

| CVE | package | verdict | blocker | confidence |
|---|---|---|---|---|
| BDSA-2026-2347 | tomcat-embed-core | no | config never enabled | medium |
| BDSA-2026-7218 | bcprov-jdk18on | no | config never enabled | high |
| BDSA-2026-7597 | spring-webflux | no | no reachable consumer | high |
| BDSA-2026-7607 | spring-webmvc | no | config never enabled | high |
| BDSA-2026-7608 | spring-webmvc | no | config never enabled | high |
| BDSA-2026-8086 | spring-boot | no | config never enabled | high |
| BDSA-2026-8087 | spring-boot | no | not packaged | high |
| BDSA-2026-8089 | spring-boot | no | config never enabled | high |
| BDSA-2026-8091 | spring-boot | no | not packaged | high |
| BDSA-2026-8092 | spring-boot | no | not packaged | high |
| BDSA-2026-9077 | thymeleaf | no | no reachable sink | high |
| BDSA-2026-9168 | netty-codec-http | no | netty client-only | high |
| BDSA-2026-9426 | netty-codec-http3 | no | netty client-only | high |
| BDSA-2026-9427 | netty-codec-http | no | netty client-only | high |
| BDSA-2026-9428 | netty-codec-http | no | netty client-only | high |
| BDSA-2026-9430 | netty-codec-redis | no | not packaged | high |
| BDSA-2026-9431 | netty-codec-http | no | netty client-only | high |
| BDSA-2026-9432 | netty-codec-http | no | netty client-only | high |
| BDSA-2026-9433 | netty-resolver-dns | no | netty client-only | high |
| BDSA-2026-9440 | netty-codec-http | no | needs malicious backend | medium |
| BDSA-2026-9442 | netty-codec-http | no | netty client-only | high |
| BDSA-2026-9445 | netty-codec-compression | no | netty client-only | high |
| BDSA-2026-9446 | netty-transport | no | netty client-only | medium |
| CVE-2025-12816 | node-forge | no | no remote input | high |
| CVE-2025-58754 | axios | no | not packaged | high |
| CVE-2025-66030 | node-forge | no | no remote input | high |
| CVE-2025-66031 | node-forge | no | no remote input | high |
| CVE-2025-67735 | netty-codec-http | no | netty client-only | medium |
| CVE-2026-0636 | bcprov-jdk18on | no | config never enabled | high |
| CVE-2026-1225 | logback-core | no | config never enabled | high |
| CVE-2026-22036 | undici | no | no remote input | high |
| CVE-2026-22746 | spring-security-core | no | config never enabled | high |
| CVE-2026-22748 | spring-security-core | no | config never enabled | high |
| CVE-2026-22751 | spring-security-core | no | config never enabled | high |
| CVE-2026-24880 | tomcat-embed-core | **YES** | EXPLOITABLE | medium |
| CVE-2026-25854 | tomcat-embed-core | no | config never enabled | high |
| CVE-2026-29145 | tomcat-embed-core | no | config never enabled | medium |
| CVE-2026-29146 | tomcat-embed-core | no | not packaged | high |
| CVE-2026-33701 | opentelemetry-instrumentation-api | no | not packaged | high |
| CVE-2026-33870 | netty-codec-http | no | netty client-only | high |
| CVE-2026-33871 | netty-codec-http2 | no | netty client-only | high |
| CVE-2026-34483 | tomcat-embed-core | no | config never enabled | high |
| CVE-2026-34486 | tomcat-embed-core | no | not packaged | high |
| CVE-2026-34487 | tomcat-embed-core | no | not packaged | high |
| CVE-2026-34500 | tomcat-embed-core | no | not packaged | high |
| CVE-2026-40973 | spring-boot | no | config never enabled | high |
| CVE-2026-45292 | opentelemetry-api | no | config never enabled | high |
| CVE-2026-5598 | bcprov-jdk18on | no | config never enabled | high |
