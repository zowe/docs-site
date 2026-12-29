# Upgrading to single-service API ML deployment

In Zowe V4, API Mediation Layer (API ML) runs only as a single service. If your Zowe V2 or Zowe V3 installation runs API ML in the multi-service deployment, use this procedure as part of your upgrade to Zowe V4.

:::info Required roles: system administrator, system programmer
:::

Single-service deployment reduces the Zowe footprint by running the Gateway, Discovery Service, API Catalog, Caching Service, and ZAAS within a single address space.

:::note
For comprehensive information about single-service deployment, performance improvements, and internal service consolidation, see [API Mediation Layer single-service deployment](../user-guide/api-mediation/api-mediation-modulith.md). For the key-by-key configuration changes, see [API ML configuration key mapping for Zowe V4](../whats-new/api-ml-v4-configuration-key-mapping.md).
:::

## System requirements and prerequisites
Before transitioning to the single-service model, verify that your z/OS environment meets the [system requirements](../user-guide/systemrequirements-zos.md) of Zowe V4.

* **Memory**  
Single-service deployment requires a **minimum of 1024 MB (1 GB)** of Java heap memory.  Set the heap size via `components.apiml.heap.init` and `components.apiml.heap.max`.  For details, see [Customizing Java Heap Sizes](../user-guide/api-mediation/configuration-customizing-java-heap-sizes.md).

## Authenticating and validating identity 
API ML supports the following methods for validating user identity. Use one of the following providers for enterprise security on z/OS:

* **SAF (System Authorization Facility) (Recommended)**  
   The Gateway uses SAF Direct APIs to authenticate users against your existing Security Server (RACF, ACF2, or Top Secret).

* **z/OSMF**  
  The Gateway delegates authentication to z/OSMF REST APIs. If you are using z/OSMF as the authentication provider, the following versions are supported: `V2R5`, `V3R1`, or `V3R2`.

## Ensuring JWT support

API ML uses JSON Web Tokens (JWT) as the primary mechanism for Single Sign-On (SSO). JWT provides the authentication context to downstream services.

### Authentication methods

* **SAF**  
  The Gateway signs the JWT directly using the private key of the server certificate. Note that API ML exclusively uses the server's identity certificate for this purpose.
  
* **z/OSMF**  
  Token issuance is delegated entirely to z/OSMF, wherein the JWT is produced by the z/OSMF authentication provider rather than the Gateway.

**Configuration using SAF:**  
1. Ensure the Gateway has access to a private key (stored in a PKCS12 keystore or SAF keyring) for signing.
2. Verify the certificate used for signing is correctly mapped in your configuration under `zowe.certificate.keystore.file`. 
3. Set `components.apiml.apiml.security.auth.provider: saf` to enable API ML to validate identities using SAF Direct APIs.

**Configuration using z/OSMF:**    
Because token generation is fully delegated to the z/OSMF authentication provider, the Gateway does not require a local private key configuration for JWT signing.

## Transitioning to single-service mode

:::caution
Ensure that all Zowe address spaces are stopped before modifying configuration files.
:::

To migrate from the multi-service deployment to the single-service deployment, apply these changes to your `zowe.yaml` file:

1. Enable API ML. Set `components.apiml.enabled` to `true`:

    ```yaml
    components:
      apiml:
        enabled: true
    ```

2. Remove the `enabled` keys of `components.gateway`, `components.discovery`, `components.zaas`, `components.api-catalog`, and `components.caching-service`. These components are not delivered in Zowe V4. The Discovery Service, ZAAS, API Catalog, and Caching Service run inside the `apiml` address space.

3. Move the settings from the `components.gateway`, `components.discovery`, `components.zaas`, `components.api-catalog`, and `components.caching-service` sections to `components.apiml`. Settings in `components.zaas` and in the other service sections that have no deprecated fallback are ignored in Zowe V4. For the mapping of each key, see [API ML configuration key mapping for Zowe V4](../whats-new/api-ml-v4-configuration-key-mapping.md).

4. Set `components.apiml.apiml.storage.mode` to `infinispan` or remove the key. The `inMemory`, `VSAM`, and `redis` storage modes are not available in Zowe V4.

:::info Alternative authentication with z/OSMF
While SAF is the recommended authentication provider, it is possible to use z/OSMF authentication with a JSON Web Token (JWT) or LTPA if you prefer not to use SAF. Note that while LTPA remains supported, it is not generally recommended.
:::

<details>

<summary>Click here for details about using z/OSMF as your authentication provider.</summary>

**z/OSMF-Based Authentication (Not Recommended)** 

To use z/OSMF as authentication provider, set `auth.provider` to `zosmf`, and `jwtAutoconfiguration` to `jwt`:
  
```yaml
components:
  apiml:
    apiml:
      security:
        auth:
          provider: zosmf
          zosmf:
            jwtAutoconfiguration: jwt
            serviceId: ibmzosmf
```

For details about using JWT and the token lifecycle, see [Authenticating with a JSON Web Token (JWT)](../user-guide/authenticating-with-jwt-token.md).

</details>

<br />

## Updating network configuration, logs, and AT-TLS

:::note
The following steps assume the default address space prefix `ZWE1`. Update this prefix according to the `zowe.job.prefix` parameter from your `zowe.yaml` file.
:::

* **Network configuration**  
  API ML uses the ports `components.apiml.port` (default `7554`) and `components.apiml.apiml.internal.discovery.port` (default `7553`) in the address space `ZWE1AG`, and the Infinispan ports `7600` and `7601`. The multi-service ports of the API Catalog (default `7552`), Caching Service (default `7555`), and ZAAS (default `7558`) are no longer used. Update your network permissions accordingly. For details, see [API Mediation Layer single-service deployment](../user-guide/api-mediation/api-mediation-modulith.md#ports).

* **Log prefix**  
  Messages from all API ML services appear under the jobname `ZWE1AG`. Update automation that looks for messages under the jobnames `ZWE1AD`, `ZWE1AC`, `ZWE1CS`, or `ZWE1AZ`. Message IDs do not change.

* **AT-TLS rules**  
  If your installation is configured with AT-TLS, update the PAGENT rules:
  1. Update the job name filters to use `ZWE1AG`. Update the [outbound rule for z/OSMF](../user-guide/configuring-at-tls-for-zowe-server.md#outbound-rule-for-zosmf) to apply to the jobname `ZWE1AG` instead of `ZWE1AZ`.
  2. Remove the rules that apply to communication between the Gateway, Discovery Service, API Catalog, Caching Service, and ZAAS, and remove the ports that are no longer used from the server rules. For the rules, see [Enabling AT-TLS](../user-guide/configuring-at-tls-for-zowe-server.md#inbound-rules).

## Refreshing infrastructure and cleanup

Update the procedure library by running the command `zwe init stc` (or use JCL `ZWEISTC`). This update ensures your `ZWESLSTC` and `ZWESISTC` members are updated for Zowe V4.

:::note
If using Zowe Cross-Memory Server (ZIS), ensure that you update APF Authorization. 
Re-run `zwe init apfauth` to ensure the ZIS load libraries are authorized.
:::

## Restarting Zowe

After completing the infrastructure refresh and mandatory cleanup, you can bring Zowe back online.

:::note
If you are using ZIS, start this component first. This server provides the authorized services required by Zowe. 
```
/S ZWESISTC 
```
For details about ZIS configuration, see [Configuring the Zowe cross memory server (ZIS)](../user-guide/configure-xmem-server.md)
:::

Start the main Zowe task. 

```
/S ZWESLSTC
```
The launcher now initializes the API Mediation Layer in a single address space instead of multiple address spaces.

## Additional Resources

* **[API Mediation Layer single-service deployment](../user-guide/api-mediation/api-mediation-modulith.md)**
* **[API ML configuration key mapping for Zowe V4](../whats-new/api-ml-v4-configuration-key-mapping.md)**