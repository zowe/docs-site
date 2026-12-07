# Configuring an authentication provider for API Mediation Layer

:::info Required roles: system administrator, security administrator
:::

Choose from the following providers to handle authentication for the API Gateway:  
- [Configuring an authentication provider for API Mediation Layer](#configuring-an-authentication-provider-for-api-mediation-layer)
  - [SAF authentication provider (Recommended)](#saf-authentication-provider-recommended)
  - [z/OSMF authentication provider](#zosmf-authentication-provider)
    - [Handling multiple z/OSMF instances](#handling-multiple-zosmf-instances)
  - [Validating authentication](#validating-authentication)

:::note
For development purposes, a dummy authentication provider is also available. This provider is not intend for production purposes. For more information, see [Dummy Authentication Provider](../extend/extend-apiml/api-mediation-layer-development-setup.md#dummy-authentication-provider) in _Deploy API Mediation Layer locally_.
:::

:::note
The `components.gateway.apiml.security.auth.provider` property of the API Gateway default depends on the installation path.  
- `zosmf` is preserved for upgraded configurations
- `saf` is the default for new installations
Set the property explicitly before upgrading.
:::

:::tip
We recommend that you use SAF as your authentication provider when possible. With the SAF provider, the API Gateway acts as the authentication service. The provided credentials are validated directly by the API Gateway via SAF APIs.
:::

## SAF authentication provider (Recommended)

The `SAF Authentication Provider` allows the API Gateway to authenticate directly with the z/OS SAF provider that is installed on the system. The user needs a SAF account to authenticate. 

Use the following property of the API Gateway to enable the `SAF Authentication Provider`:
```
components.gateway.apiml.security.auth.provider: saf
```

:::note

Starting in Zowe v3.4.0, System Authorization Facility (SAF) is the default authentication provider (`apiml.security.auth.provider=saf`) for all new installations performed via Portable Software Instance (**PSWI**), which is the recommended method for installing Zowe API Mediation Layer (API ML). Under this framework, authentication requests natively utilize SAF directly rather than routing explicitly through z/OSMF for initial validation. If the API Gateway is configured to use SAF authentication, z/OSMF APIs used by Desktop Explorer apps authenticate using PassTickets instead of a JWT/LTPA token. Due to this dependency, ensure that 
PassTickets are configured and enabled for z/OSMF. For more information about how to configure PassTickets for z/OSMF authentication, see [Addressing z/OSMF PassTicket and authentication requirements](./api-mediation/configuring-passtickets-for-zosmf-authentication.md).

:::

## z/OSMF authentication provider

The `z/OSMF Authentication Provider` is the alternative provider which allows the API Gateway to authenticate with the z/OSMF service. In this case, user access to z/OSMF is required to authenticate.

Use the following properties of the API Gateway to enable the `z/OSMF Authentication Provider`:
```yaml
components.gateway.apiml.security.auth.provider: zosmf
components.gateway.apiml.security.auth.zosmf.serviceId: ibmzosmf  # Default z/OSMF service ID
```

**`components.gateway.apiml.security.auth.zosmf.serviceId`**  
 Change only if you customized the z/OSMF service ID in your static API definition. The value must match the `serviceId` of the z/OSMF static definition that Zowe generates during configuration. The z/OSMF APPLID is taken from the global `zOSMF.applId` and is not set by this property.
  
 **Default:** `ibmzosmf`.

 In multi-service deployments, you can also set this value under `components.zaas.apiml.security.auth.zosmf.serviceId`, which takes precedence. In single-service deployments set it under `components.gateway` or `components.apiml` (gateway takes precedence).

 ### Handling multiple z/OSMF instances

 If your environment utilizes multiple z/OSMF instances, choose one of the following configuration options based on your architectural needs:

- **Identical instances (HA across sysplex):**   
Use this option if your z/OSMF instances are identical and you want the API Gateway to automatically load-balance requests across your sysplex for High Availability.

  Use the same service ID (`ibmzosmf`). The Gateway discovers all instances and load-balances.

  **Example:**
  ```yaml
  components:
    gateway:
      apiml:
        security:
          auth:
            zosmf:
              serviceId: ibmzosmf

  ```

- **Distinct instances (different LPARs with different configs):** 

  Assign a unique service ID to each distinct z/OSMF instance. This unique value must exactly match the custom serviceId specified in the corresponding z/OSMF static API definition that Zowe generates during configuration.
  
  **Example:**
  ```yaml
  components:
    gateway:
      apiml:
        security:
          auth:
            zosmf:
              serviceId: ibmzosmf-lpar2
  ```

## Validating authentication

Use the following steps to validate the functionality of both z/OSMF and SAF authentication providers.

When configuring the SAF authentication provider, the system issues the informational message `ZWEAM105I`. 

:::note
The validation steps below use _curl_, which can be executed directly from the API ML server. _curl_ is shipped with the API ML binaries and can be found in the `bin/utils` directory of your Zowe installation.
:::

Follow these steps to validate your authentication setup:

1. Set your authentication provider to SAF.  
You can verify this setting by checking your server logs for the `ZWEAM105I` message.

2. Verify _curl_ availability.  
Confirm that you have access to _curl_ either on your local client machine or via the `bin/utils` directory on the API ML server.

3. Verify credentials and issue a token.  
Submit a login request to generate an authentication token.

    ```Bash
    curl -kvu "username:password" -X POST https://hostname:port/gateway/api/v1/auth/login
    ```
    A successful response returns an authentication token in the `Set-Cookie` header:

    ```
    < Set-Cookie: apimlAuthenticationToken=APIML_TOKEN
    ```

4. Validate the token.  
Verify that the token you just issued is recognized and valid.

    ```Bash
    curl -kso /dev/null -w "%{http_code}" --cookie "apimlAuthenticationToken=APIML_TOKEN" https://hostname:port/gateway/api/v1/auth/query
    ```
    * **APIML_TOKEN**  
    The authentication token value returned in the `Set-Cookie` header during the login step.

    A successful validation returns the HTTP status code `200`. 

5. Validate downstream z/OSMF authentication.  
Verify that the API ML token can successfully authenticate to downstream z/OSMF services.

    :::note
    When using SAF authentication, API ML must be configured to use PassTickets to route requests to z/OSMF. Without PassTicket configuration, the validation will fail. For more information, see [Enabling single sign on for extending services via PassTicket configuration](../user-guide/api-mediation/configuration-extender-passtickets.md).
    :::

    Run the following command to validate that login to z/OSMF via API ML works using the API ML token:

    ```Bash
    curl -kso /dev/null -w "%{http_code}" --cookie "apimlAuthenticationToken=APIML_TOKEN" -H "X-CSRF-ZOSMF-HEADER: *" -X POST https://hostname:port/ibmzosmf/api/v1/zosmf/services/authenticate
    ```

    A successful login returns the HTTP status code `200`.

6. For High Availability (HA) setup, validate cross-instance token trust.  
For HA setups, it is necessary to validate that individual instances trust tokens issued by another instance. Generate a token on one instance, and validate this same token against a different instance.

    **Generate token on instance 1:**
    ```bash
    curl -kvu "username:password" -X POST https://hostname1:port/gateway/api/v1/auth/login
    ```

    **Validate the same token on instance 2:**

    ```bash
    curl -kso /dev/null -w "%{http_code}" --cookie "apimlAuthenticationToken=APIML_TOKEN" https://hostname2:port/gateway/api/v1/auth/query
    ```

    Successful validation across instances returns the HTTP status code `200`.





