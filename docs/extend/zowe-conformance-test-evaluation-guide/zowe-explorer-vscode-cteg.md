# Zowe Explorer for Visual Studio Code Conformance

Items marked **Required** are required for an extension to be conformant. Items marked **Best Practice** are considered best practices for conformant extensions.

## General Extension

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 1 | v3 | x | | | **Naming:** If the extension uses the word "Zowe" in its name, it abides by [Trademark Usage](https://www.linuxfoundation.org/trademark-usage/) to ensure the word Zowe is used in a way intended by the Zowe community. |
| 2 | v3 | | x | | **No Zowe CLI plugin installation requirement:** If the extender makes use of a Zowe CLI profile other than the Zowe Explorer default `zosmf` then the extension must not make any assumptions that a matching Zowe CLI plugin has been installed in the Zowe Explorer user's environment. |
| 3 | v3 | x | | | **Publication tag:** If the extension is published in a public catalog or marketplace such as Npmjs, Open-VSX, or VS Code Marketplace, it uses the tag or keyword "Zowe" so it can be found when searching for Zowe and be listed with other Zowe offerings. |
| 4 | v3 | x | | | **Support:** Extension has documentation with instructions on how to report problems that are related to the extension and not Zowe Explorer. It needs to explain how users can determine if a problem is related to the extension or Zowe Explorer. |
| 5 | v3 | | x | | **User settings consistency:** Extender provides a consistent user settings experience. For VS Code extensions, extender follows the recommended naming convention for configuration settings as described in VS Code's configuration contribution documentation |
| 6 | v3 | x | | | **Using .zowe in user settings:** Extender avoids starting setting names with the prefix `zowe.`, which is reserved for Zowe Explorer and other extensions maintained by the Zowe Project. |
| 7 | v3 | | x | | **Error message consistency:** Extension follows the recommended error message format indicated in the Zowe Explorer extensibility documentation to provide a consistent user experience with Zowe Explorer. |
| 8 | v3 | | x | | **Zowe SDK usage:** Extension utilizes the available Zowe SDKs that standardize z/OS interactions as well as other common capabilities that are used by many other Zowe extensions and tools unless the extension's goal is to provide a new implementation with clearly stated goals. |
| 9 | v3 | x | | | **Sharing Zowe profiles:** If the Extension accesses the same mainframe service as a Zowe CLI plug-in, the connection information should be shared via Zowe Team Config (zowe.config.json) |
| 10 | | | | | Mark all that apply: (a) (b) (c) (d)<br />Extension enhances the mainframe user experience [a]<br />OR<br />Extension utilizes the extensibility APIs provided by Zowe Explorer [b, c, d] |
| 10a | | x | | | a. Extension interacts with mainframe content retrieved via Data Set, USS or Jobs view |
| 10b | | x | | | b. Extension Accessing Profiles |
| 10c | | x | | | c. Data Provider Extension |
| 10d | | x | | | d. Extension Adding Menus |

## [a] Extension Interacts with mainframe assets delivered by Zowe Explorer

Criteria for VS Code extensions that access or interact with Zowe Explorer assets (i.e. data sets, USS, jobs).

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 11 | v3 | x | | | **README.MD File:** Extension documents the following in its associated README.MD file (displayed at the appropriate Marketplace):<br />(1) recommends use of Zowe Explorer<br />(2) describes the relationship to Zowe Explorer<br />(3) describes the scenario that leverages Zowe Explorer<br />(4) uses the "zowe" TAG<br />Sample verbiage: Recommended for use with Zowe Explorer. [Extension-name] extension uses the Zowe Explorer to access mainframe files and then ....[complete-your-use-case-here] |

## [b] Extension Accessing Profiles

Criteria for VS Code extensions that want to access the same Zowe CLI profiles that Zowe Explorer uses:

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 12 | v3 | x | | | **VS Code extension dependency:** If the extension calls the Zowe Explorer API it must declare Zowe Explorer as a VS Code extension dependency by including an `extensionDependencies` entry for Zowe Explorer in its package.json file. This ensures Zowe Explorer and Zowe Explorer API are activated and initialized for proper use by its extenders. |
| 13 | v3 | x | | | **Zowe Extender access:** Extension accesses the shared Zowe Explorer profiles cache via `ZoweExplorerApi.IApiRegisterClient.getExplorerExtenderApi()` API as documented in the Zowe Explorer extensibility documentation. |
| 14 | v3 | x | | | **Added Profile Type initialization:** If the extension has a dependency on a new Zowe CLI profile type other than the Zowe Explorer default `zosmf`, it calls `ZoweVsCodeExtension.getZoweExplorerApi().getExplorerExtenderApi().initForZowe(profileType, profileTypeConfigurations)` to ensure that the profile type is supported and managed by the extension without a Zowe CLI plugin installed. |
| 15 | v3 | | x | | **Base Profile and Tokens:** Extension supports base profiles and tokens |
| 16 | v3 | x | | | **Team Configuration File:** Extension supports the Zowe CLI team configuration file format. |
| 17 | v3 | | x | | **v1 Profile Support:** The plug-in does not use (read or write) v1 profiles. |

## [c] Extension Serves as a Data Provider

Criteria for VS Code extensions that extend the Zowe Explorer MVS, USS, or JES tree views to use alternative z/OS interaction protocols such as FTP or a REST API.

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 18 | v3 | x | | | **VS Code extension dependency:** If the extension calls the Zowe Explorer API it must declare Zowe Explorer as a VS Code extension dependency by including an `extensionDependencies` entry for Zowe Explorer in its package.json file. This ensures Zowe Explorer and Zowe Explorer API are activated and initialized for proper use by its extenders. |
| 19 | v3 | x | | | **New Zowe CLI profile type:** Extension registers its new API instances with a new profile type name for the different Zowe Explorer views via the `ZoweExplorerApi.IApiRegisterClient.register{Mvs\|Uss\|Jes}Api(profileTypeName)` call as indicated from the Zowe Explorer extensibility documentation |
| 20 | v3 | | x | | **Matching Zowe CLI Plugin:** Provide a Zowe CLI Plugin for the data provider's new profile type that implements the core capabilities required for the new protocol that users can then also use to interact with the protocol outside of the Zowe Explorer extension using Zowe CLI commands. |
| 21 | v3 | x | | | **Data provider API implementation:** Extension fully implements and registers to at least one of the three Zowe Explorer interfaces or alternatively throw exceptions that provide meaningful error messages to the end-user in the 'Error.message' property that will be displayed in a dialog. |
| 22 | v3 | | x | | **API test suite implementation:** If the extension implements a Zowe Explorer API data provider interface, it should implement a test suite that calls each of the implemented API methods. |

## [d] Extension Adding Menus

Criteria for VS Code extensions adding menu and commands to VS Code that utilize Zowe Explorer data or extend Zowe Explorer capabilities.

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 23 | v3 | | x | | **VS Code extension dependency:** If the extension calls the Zowe Explorer API it should declare Zowe Explorer as a VS Code extension dependency by including an `extensionDependencies` entry for Zowe Explorer in its package.json file. This ensures Zowe Explorer and Zowe Explorer API are activated and initialized for proper use by its extenders. |
| 24 | v3 | x | | | **Command operations:** If the extension is adding new commands to Zowe Explorer's tree views, the commands must not replace any existing Zowe Explorer commands. |
| 25 | v3 | | x | | **Command categories 1:** If the extension adds to contributes.commands in package.json, the value assigned to the category property contains the extension name. |
| 26 | v3 | x | | | **Command categories 2:** If the extension assigns values to the category property in contributes.commands in package.json, the value cannot be "Zowe Explorer". |
| 27 | v3 | x | | | **Context menu groups:** If contributing commands to Zowe Explorer's context menus, the extension follows the Zowe Explorer extensibility documentation and adds them in new context menu groups that are located below Zowe Explorer's existing context menu groups in the user interface. |
| 28 | v3 | | x | | **Adding New Menu Items:** If the extension is adding new commands and context menu entries to the Zowe Explorer tree view nodes, the new command name is consistent with the terminology and naming conventions of the existing Zowe Explorer menu entries. More information is provided in the Zowe Explorer extensibility documentation. |
| 29 | v3 | x | | | **Existing Menu Items:** Extension does not overwrite any existing Zowe Explorer command and context menu entries |
| 30 | v3 | | x | | **Context menu items:** If contributing commands to Zowe Explorer's views (such as Data Sets, USS, or Jobs), the extension should only add them to the view's right-click context menus. |
