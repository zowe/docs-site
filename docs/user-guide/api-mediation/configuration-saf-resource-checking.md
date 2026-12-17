# Configuring SAF resource checking 

:::info Roles: system programmer, system administrator, security administrator
:::

You can use various SAF resource providers depending on your use case to handle the SAF authorization check. Follow the procedure in this article that applies to your specific configuration use case. 

## SAF Resource Checking Providers 

API ML can check for the authorization of the user using the endpoint `POST /gateway/auth/check`. Note that this endpoint does not use the `/api/v1` prefix. Access to a SAF resource is checked with your External Security Manager (ESM).

Verification of the SAF resource is possible by any of the following three providers:

- **native**  
  The Native JZOS classes from Java are used to determine SAF resource access. This is the default provider.

  **Note:** This provider cannot be used off-platform.

- **endpoint**  
The endpoint provider relies on APIs such as through a REST endpoint call (for example ZSS). This option is disabled by default. In Zowe, ZSS provides the API to check for SAF resource authorization.

- **dummy**  
The dummy provider is the lowest priority provider. This is the dummy implementation and is defined in a file.

**Prioritization of the provider**

Verification of the SAF resource uses the first available provider based on a predefined priority order. The provider selection logic evaluates providers in the following order: **native**, **endpoint**, **dummy**. The first provider that is available and enabled in the configuration is used. The default configuration resolves to the **native** provider.

:::note
The property `components.gateway.apiml.security.authorization.provider` controls the SAF resource authorization provider. Do not confuse this property with the similarly-structured property `components.gateway.apiml.security.auth.provider`, which controls the authentication provider (for example, `zosmf` or `saf`).
:::

### Setting the native provider to perform SAF resource check (Default setting) 

The Native provider is the most straight-forward approach to use the SAF resource checking feature on the mainframe.

1. Open the file `zowe.yaml`.
2. Find or add the following property with the value set as `native`:
  ```
  components.gateway.apiml.security.authorization.provider: native
  ```

3. Restart Zowe.

:::tip
Enable this provider when classes `com.ibm.os390.security.PlatformAccessControl` and `com.ibm.os390.security.PlatformReturned`
are available on the classpath. This approach uses the method described in [Class PlatformAccessControl](https://www.ibm.com/support/knowledgecenter/SSYKE2_8.0.0/com.ibm.java.zsecurity.api.80.doc/com.ibm.os390.security/com/ibm/os390/security/PlatformAccessControl.html?view=kc#checkPermission-java.lang.String-java.lang.String-java.lang.String-int-) in the IBM documentation.
:::

:::note
Ensure that your system uses the same version of Java as the classes and method signatures.
:::

### How SAF resource checking works

API ML uses SAF resource checking to protect its own endpoints. The Gateway checks resources in the `ZOWE` class, such as `APIML.SERVICES` and `APIML.DEBUG`, and does not check SAF resources on behalf of the services that it routes to. The process follows these steps:

1. A request reaches an API ML endpoint that is protected by a SAF resource.
2. The configured authorization provider (`native`, `endpoint`, or `dummy`) performs the SAF authorization check for the authenticated user.
3. The External Security Manager (ESM), such as IBM RACF, ACF2, or Top Secret, evaluates the access.
4. If the user has the required access level, the request is processed. If not, API ML denies the request.

#### Authorization boundaries

Selecting an authorization provider does not cause the Gateway to enforce SAF resources, such as `MQQUEUE` or `FACILITY` profiles, on the APIs that the Gateway routes to. Each routed service authorizes its own users. To control access to a service, configure the security of that service.

The following table lists the SAF resources that API ML itself uses:

| SAF Class | Resource Name | Required access level | Description |
|-----------|--------------|-----------------------|-------------|
| `ZOWE` | `APIML.SERVICES` | `READ` | Controls access to information about API services. For more information, see [Obtaining information about API services](../obtaining-information-about-api-services.md). |
| `ZOWE` | `APIML.DEBUG` | `CONTROL` | Controls access to the actuator endpoints that change the running configuration. For more information, see [Configuring APIML.DEBUG](#configuring-apimldebug). |

:::note
API ML can return an access error in three different situations. Identify which situation applies before you troubleshoot.

- **Authorization check:**  
  A client calls `POST /gateway/auth/check` to ask whether the authenticated user has access to a SAF resource. The response reports the result of that check. The response does not indicate that the `/gateway/auth/check` endpoint itself is denied.
  - `204 No Content`: the user has the requested access.
  - `401 Unauthorized` with message `ZWEAG711E` ("The principal '…' is missing queried authorization"): the user is authenticated but does not have the requested access. This response is the result of the check. The `401` response does not mean that the credentials are invalid, even though the status code is the same as for an authentication failure.
- **Protected endpoint denial:**  
  A client calls an API ML endpoint that requires a SAF resource, such as an actuator endpoint that requires `CONTROL` access to `APIML.DEBUG`. API ML denies the request when the user does not have the required access level to that resource. The response is `403 Forbidden`. For example, a `POST` request to `/application/loggers` returns `403` when the user does not have `CONTROL` access to `APIML.DEBUG`.
- **Authentication failure:**  
  A client sends a request without valid credentials. API ML rejects the request with `401 Unauthorized` before API ML performs any SAF check. Endpoints that require authentication only, such as the health, info, and version endpoints, return this failure. For more information, see [Configuring health check, information, and version endpoint protection](./configuration-health-endpoint-protection.md).
:::

### Configuring APIML.DEBUG

To permit modification access to Gateway actuator endpoints, you must configure the `APIML.DEBUG` SAF resource in the `ZOWE` class for your respective ESM with the `CONTROL` access level.

**IBM RACF example**  
The following example defines and permits the `APIML.DEBUG` resource in IBM RACF:

```
RDEFINE ZOWE APIML.DEBUG UACC(NONE)
PERMIT APIML.DEBUG CLASS(ZOWE) ID(ZWEADMIN) ACCESS(CONTROL)
SETROPTS RACLIST(ZOWE) REFRESH
```

**ACF2 example**

The following example defines and permits the API ML debug resource in ACF2. The API ML debug resource is split into `RECKEY APIML` and the suffix `DEBUG`:

```
SET RESOURCE(ZOW)
RECKEY APIML ADD(DEBUG SERVICE(CONTROL) ROLE(ZWEADMIN) ALLOW)
F ACF2,REBUILD(ZOW)
```

**Top Secret example**
The following example defines and permits the `APIML.DEBUG` resource in TSS:

```
TSS PERMIT(ZWEADMIN) ZOWE(APIML.DEBUG) ACCESS(CONTROL)
```

### Setting the endpoint provider to perform SAF resource check

To use the endpoint provider it is necessary to enable the endpoint property and customize the URL corresponding to the SAF resource authorization. By default, the ZSS API is configured and used.

1. Open the file `zowe.yaml`.
2. Find or add the following properties and their corresponding values:
   - `components.gateway.apiml.security.authorization.provider: endpoint` 
   - `components.gateway.apiml.security.authorization.endpoint.enabled: true`
   - (Optional)`components.gateway.apiml.security.authorization.endpoint.url: <endpoint_url>`
  
   When using ZSS, the default value of the property
   `components.gateway.apiml.security.authorization.endpoint.url` is `https://<haInstance_hostname>:<gateway_port>/zss/api/v1/saf-auth`

   - **haInstance_hostname**  
     Specifies the Zowe instance hostname from the configuration.
   - **gateway_port**  
     Specifies the Gateway port from the configuration.
   
3. Restart Zowe.

:::note Endpoint provider limitations
The endpoint provider accepts only the resource class `ZOWE`. For each check, the provider calls `<configured-url>/{entity}/{level}` and, for token-authenticated requests, passes the JWT of the user in the API ML authentication cookie. For other authentication types, such as Basic authentication, the endpoint provider does not forward user credentials to the endpoint. The endpoint provider does not check resources of other classes, such as `MQQUEUE` or `FACILITY`.
:::

:::tip Provider recommendations
- Use the **native** provider in production environments for best performance and direct SAF integration on z/OS.
- The **endpoint** provider is deprecated in favor of the native provider. It remains available for compatibility, but new deployments should use the native provider when possible.
:::

###  Setting the dummy provider to perform SAF resource check

Use the Dummy provider for testing purpose outside of the mainframe.

1. Open the file `zowe.yaml`.
2. Find or add the following property with the value `dummy`:
  ```
  components.gateway.apiml.security.authorization.provider: dummy
  ```

3. Create the file `saf.yml` in the component directory, which is the working directory of the component. The path is relative to the component working directory (`./saf.yml`):
 * Single-service deployment: `<zowe_installation_dir>/components/apiml/saf.yml`  
  ZAAS runs in the same process, so this is the only file required.
 * Microservice deployment: create the file in the component directory of both the Gateway and ZAAS:
   * `<zowe_installation_dir>/components/gateway/saf.yml`
   * `<zowe_installation_dir>/components/zaas/saf.yml`
  
    Alternatively, you can create the file `mock-saf.yml` in the test module (root folder). 

4. Restart Zowe.

:::caution Important:
It is necessary to read the file outside of the JAR. A file (inner or outside) has to exist.
:::

The following YAML presents the structure of the file. Each key is on its own line, and each level is indented below its parent:

```yaml
safAccess:
  <CLASS>:
    <RESOURCE>:
      <LEVEL>:
        - <UserID>
```
- **CLASS**  
  Specifies the name of the SAF class.
- **RESOURCE**  
  Specifies the name of the SAF resource.
- **LEVEL**  
  Specifies the access level, such as `READ` or `CONTROL`. The user IDs listed under the level are granted that access.
- **UserID**  
  Specifies a user ID that has the access level to the resource.

The following example grants `READ` access to `APIML.SERVICES` and `CONTROL` access to `APIML.DEBUG` in the `ZOWE` class:

```yaml
safAccess:
  ZOWE:
    APIML.SERVICES:
      READ:
        - ZWEADMIN
        - USER1
    APIML.DEBUG:
      CONTROL:
        - ZWEADMIN
```

:::note Notes
- Classes and resources are mapped into a map. Each resource maps access levels to a list of user IDs.
- The load method does not support combining the elements on one line with periods (`.`), such as `safAccess.<CLASS>.<RESOURCE>.<LEVEL>: [users]`. A period that is part of a resource name, such as `APIML.SERVICES`, is valid.
- Ensure that each element is separated onto its own line.
- The field `safAccess` is not required to define an empty file without a definition.
- Classes and resources cannot be defined without the access level and the user ID list.
- When a user has multiple definitions of the same class and resource only the most privileged access level loads.

:::

## Related resources

- [IBM RACF documentation](https://www.ibm.com/docs/en/zos/latest?topic=racf)
- [Class PlatformAccessControl (IBM Java)](https://www.ibm.com/support/knowledgecenter/SSYKE2_8.0.0/com.ibm.java.zsecurity.api.80.doc/com.ibm.os390.security/com/ibm/os390/security/PlatformAccessControl.html?view=kc#checkPermission-java.lang.String-java.lang.String-java.lang.String-int-)
- [Zowe ZSS documentation](../../getting-started/zowe-architecture.md#zss)

