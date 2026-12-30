# Zowe Conformance Test Evaluation Guide Overview

The Zowe Conformance Test Evaluation Guide is a set of self-certifying and self-service tests to help the development community integrate and extend specific technology into the Zowe framework. 

This guide describes the requirements of the four available conformance programs. Items marked(required) are required for an application to be conformant. Items marked (best
practice) are considered best practices for conformant applications.

These Zowe Conformance criteria are applicable to the lastest Zowe LTS Release.

## Contents

- [Zowe CLI](zowe-cli-cteg.md)
  - [Infrastructure](zowe-cli-cteg.md#infrastructure)
  - [Installation](zowe-cli-cteg.md#installation)
  - [Naming](zowe-cli-cteg.md#naming)
  - [Profiles](zowe-cli-cteg.md#profiles)
  - [Support](zowe-cli-cteg.md#support)
  - [Documentation](zowe-cli-cteg.md#documentation)
- [Zowe API Mediation Layer](zowe-api-ml-cteg.md)
  - [Application Service](zowe-api-ml-cteg.md#application-service)
  - [REST API Documentation](zowe-api-ml-cteg.md#rest-api-documentation)
  - [REST API Naming and Addressing](zowe-api-ml-cteg.md#rest-api-naming-and-addressing)
  - [Service Requests and Responses](zowe-api-ml-cteg.md#service-requests-and-responses)
  - [Authentication and Authorization](zowe-api-ml-cteg.md#authentication-and-authorization)
  - [Versioning and Support](zowe-api-ml-cteg.md#versioning-and-support)
  - [WebSocket Services](zowe-api-ml-cteg.md#websocket-services)
  - [Directory and File Ownership Permissions](zowe-api-ml-cteg.md#directory-and-file-ownership-permissions)
  - [Packaging](zowe-api-ml-cteg.md#packaging)
  - [Support](zowe-api-ml-cteg.md#support)
- [Zowe Application Framework](zowe-application-framework-cteg.md)
  - [Packaging](zowe-application-framework-cteg.md#packaging)
  - [Packaging Format and Manifest](zowe-application-framework-cteg.md#packaging-format-and-manifest)
  - [Web UIs All](zowe-application-framework-cteg.md#web-uis-all)
  - [Web UI IFrame](zowe-application-framework-cteg.md#web-ui-iframe)
  - [Web UI Non-IFrame](zowe-application-framework-cteg.md#web-ui-non-iframe)
  - [UI Design](zowe-application-framework-cteg.md#ui-design)
  - [Localization and Internationalization (l10n and i18n)](zowe-application-framework-cteg.md#localization-and-internationalization-l10n-and-i18n)
  - [App Server](zowe-application-framework-cteg.md#app-server)
  - [Documentation](zowe-application-framework-cteg.md#documentation)
  - [Logging](zowe-application-framework-cteg.md#logging)
  - [Encoding](zowe-application-framework-cteg.md#encoding)
  - [Storage](zowe-application-framework-cteg.md#storage)
  - [Directory and File Ownership Permissions](zowe-application-framework-cteg.md#directory-and-file-ownership-permissions)
  - [Lifecycling as a Zowe address space](zowe-application-framework-cteg.md#lifecycling-as-a-zowe-address-space)
  - [Support](zowe-application-framework-cteg.md#support)
- [Zowe Explorer for Visual Studio Code](zowe-explorer-vscode-cteg.md)
  - [General Extension](zowe-explorer-vscode-cteg.md#general-extension)
  - [[a] Extension Interacts with mainframe assets delivered by Zowe Explorer](zowe-explorer-vscode-cteg.md#a-extension-interacts-with-mainframe-assets-delivered-by-zowe-explorer)
  - [[b] Extension Accessing Profiles](zowe-explorer-vscode-cteg.md#b-extension-accessing-profiles)
  - [[c] Extension Serves as a Data Provider](zowe-explorer-vscode-cteg.md#c-extension-serves-as-a-data-provider)
  - [[d] Extension Adding Menus](zowe-explorer-vscode-cteg.md#d-extension-adding-menus)
- [Appendix: Revision History](#appendix-revision-history)

## Appendix: Revision History

| Date | Document Version | Change | Comment |
|------|------------------|--------|---------|
| 2024-09-03 | 3.0.0 | Initial Release | NONE |
