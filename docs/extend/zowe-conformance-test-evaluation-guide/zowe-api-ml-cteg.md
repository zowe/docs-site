# Zowe API Mediation Layer Conformance

Items marked **Required** are required for an application to be conformant. Items marked **Best Practice** are considered best practices for conformant applications.

## Application Service

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 1 | v3 | x | | | The product or applications that extends Zowe API ML must provide at least one API service registered with the Zowe API ML Discovery Service |
| 2 | | | | | A service must be registered using one of the following methods (mark which one applies, (a) or (b)): |
| 2a | v3 | | x | | a. Dynamic Registration (best practice) |
| 2b | v3 | x | | | b. Static Definition (minimum requirement) |
| 3 | v3 | x | | | The service must provide a default service ID that is prefixed by the organization/provider name.<br />Examples of compliant service IDs: zowemonitoring, bcmjclcheck, ibmims, rocketterasam<br />Examples of non-compliant service IDs: jclcheck, myims, mydb2<br />Note: The service ID is part of the URL |
| 4 | v3 | x | | | The service ID must be configurable externally after deployment |
| 5 | v3 | x | | | The service ID must be written in lower case, contain only letters, digits and hyphens, start and end with a letter or digit, and be limited to 63 characters |
| 6 | v3 | x | | | Services must provide API ID to provide grouping of APIs provided by multiple services. The API ID is for example used for Automated CLI Client Configuration. The API ID must be prefixed by the organization/provider name. Example of the API ID: zowe.apiml.apicatalog<br />Note: API ID isn't part of the URL |
| 7 | v3 | x | | | The published service URL must follow the gateway URL conventions |
| 8 | | | | | **Versioned:** For versioned APIs, service URLs must contain a service ID in the first place in the path, before the service version (all formats). Example formats (mark only one section - Versioned or Non-Versioned): |
| 8a | v3 | x | | | - `{serviceId}/api/v1` reserved for REST APIs |
| 8b | v3 | x | | | - `{serviceId}/ui/v1` reserved for UIs |
| 8c | v3 | x | | | - `{serviceId}/ws/v1` reserved for WebSockets |
| 8d | v3 | x | | | - `{serviceId}/graphql` reserved for GraphQL APIs |
| 8 | | | | | **Non-Versioned:** For non-versioned APIs or APIs versioned differently (e.g. z/OSMF), use the following formats: |
| 8e | v3 | x | | | - `{serviceId}/api` reserved for REST APIs |
| 8f | v3 | x | | | - `{serviceId}/ui` reserved for UIs |
| 8g | v3 | x | | | - `{serviceId}/ws` reserved for WebSockets |
| 8h | v3 | x | | | - `{serviceId}/graphql` reserved for GraphQL APIs |
| 9 | | | | | Registration of the service must be performed via one of the supported methods (mark which one applies, (a), (b) or (c)): |
| 9a | v3 | x | | | a. Dynamic registration of an application |
| 9b | v3 | x | | | b. Copying the static API definition YAML file to the workspace api-definitions directory |
| 9c | v3 | x | | | c. Adding the static API definition YAML file path to zowe.yaml |

## REST API Documentation
 
| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 10 | v3 | x | | | Documentation is Swagger/Open API 2.0/Open API 3.0 compliant in case of GraphQL API please provide Swagger with one endpoint e.g. the GraphQL. This will be improved in V4. |
| 11 | v3 | x | | | Every public resource is documented with a description of each end-point |
| 12 | v3 | x | | | Every method of each public REST endpoint is documented |
| 13 | v3 | x | | | Every method of each public REST endpoint is demonstrated by example. The examples are part of the documentation. |
| 14 | v3 | x | | | Every parameter (headers, query parameters, payload, cookies, status codes etc.) is documented with definitions of all possible values and their associated meanings |
| 15 | v3 | x | | | Every HTTP error code must be documented. If the endpoint has additional and more granular error codes only provide the documentation reference. |
| 16 | v3 | | x | | Every REST endpoint has associated code snippet showing the client usage of the endpoint. |

## REST API Naming and Addressing

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 17 | v3 | | x | | Encoded slash is not used |
| 18 | v3 | x | | | The service interprets values independent of their URL encoding |
| 19 | v3 | | x | | lowerCamelCase is used for names of resources, parameters, and JSON properties |

## Service Requests and Responses

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 20 | v3 | | x | | REST API - Request and response payloads are in JSON or binary data format |
| 21 | v3 | x | | | REST API - Since in JSON format, links are relative, links in responses payloads should not contain the schema, hostname, and port. Alternatively, an absolute link can be used, in which case the service must translate the link to the form that goes through the Gateway that is based on the X-Forwarded-* Headers. |
| 22 | v3 | x | | | WebSocket (if applicable) - Service URIs contained in WebSocket messages payload are addressed through the API ML Gateway |
| 23 | v3 | x | | | UI (if applicable) - The UI uses relative links and does not contain the schema, hostname, and port. Alternatively an absolute link can be used, in which case the service must translate the link to the form that goes through the Gateway that is based on the X-Forwarded-* Headers |

## Authentication and Authorization

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 24 | v3 | x | | | Resources are protected by SAF authorization. All Single-Sign-On methods under item 25 are based on SAF authentication. |
| 25 | | | | | Services support Single-Sign-On using at least one of the following methods (mark which apply, (a), (b) or (c)): |
| 25a | v3 | x | | | (a) Services accept PassTickets in the Authorization header of the HTTP requests using the basic authentication scheme (httpBasicPassTicket). |
| 25b | v3 | x | | | (b) Services accept Zowe JWT token in the cookie (zoweJwt) |
| 25c | v3 | x | | | (c) Services accept SAF Identity Token in the cookie (safIdt) |

## Versioning and Support

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 26 | v3 | | x | | Service implementation follows the semantic versioning model. |
| 27 | v3 | x | | | If the API service has more than one version, last two major versions are supported by the API service. |

## WebSocket Services

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 28 | v3 | x | | | WebSocket connection creation, all subsequent communication between WebSocket client, and server is routed through the API ML Gateway |
| 29 | v3 | x | | | WebSocket connections are closed by the initiator through API ML Gateway |

## Directory and File Ownership Permissions

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 30 | v3 | x | | | A conformant application must not modify the contents of the Zowe runtime USS directory and it must not change any directory or file permissions or ownership within the Zowe runtime |
| 31 | v3 | x | | | A conformant application must not modify the permissions or ownership of a Zowe instance directory workspace. |

## Packaging

**Applicable if LIFECYCLED.** Satisfy the following criteria to lifecycle a service with Zowe. By lifecycling we mean that Zowe Launcher will start, configure, validate and stop the service:

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 32 | v3 | x | | | If the extension is standalone (not bundled with other products), the extension convenience build (non-SMPE) MUST package itself into zip, tar, or pax format. |
| 33 | v3 | x | | | The extension MUST package a manifest.yaml (or manifest.yml, or manifest.json) into final package. |
| 34 | v3 | x | | | If the extension is standalone (not bundled with other products), the manifest file MUST be placed in the root directory after it's extracted or installed. |
| 35 | v3 | x | | | The extension manifest MUST contain "name" definition. |
| 36 | v3 | | x | | It's recommended to define "version" in the extension manifest. |
| 37 | v3 | | x | | It's recommended to define "license" in the extension manifest. |
| 38 | v3 | | x | | It's recommended to define "title" and "description" in the extension manifest. |
| 39 | v3 | | x | | It's recommended to define "build" in the extension manifest to describe the source code information from version control systems. |
| 40 | v3 | | x | | The extension is suggested to define "commands.install", "commands.configure", and/or "commands.start" to instruct Zowe how to install, configure or start in Zowe context. |
| 41 | v3 | x | | | A general Zowe packaging requirement that applies to all components. If the extension provides API ML services (i.e. services that will be registered under API ML), those services MUST be defined as entries of "apimlServices" in the extension manifest. |

## Support

| Item | Version | Required | Best Practice | Conformant | Criteria |
|------|---------|----------|---------------|------------|----------|
| 42 | v3 | x | | | Submitter describes how Support is provided and Support details are clearly documented |
