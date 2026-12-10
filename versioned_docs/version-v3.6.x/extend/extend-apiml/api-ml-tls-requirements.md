# Zowe API ML TLS requirements

The Transport Layer Security (TLS) protocol secures data transport for all connections to Zowe API Mediation Layer (API ML) services. While you can temporarily disable TLS for debugging or local development, TLS is enabled by default in all production modes. As a system administrator or API developer, review this article to learn the TLS requirements for each API ML component and how to set the ciphers that API ML services use.

## Zowe API ML TLS requirements {#zowe-api-ml-tls-requirements}

API ML requires TLS-secured HTTPS communication for all internal services. Configure each component with the appropriate keystores, truststores, and HTTPS ports. A keystore or truststore can be a file or a SAF keyring. For more information about creating and managing certificates, see [Managing certificates in Zowe API Mediation Layer](./certificate-management-in-zowe-apiml.md).

- **API Client**
    - Acts strictly as a client, not an HTTPS server.
    - Must trust the API Gateway's server certificate through a local truststore or a SAF keyring that contains the Gateway's CA or server certificate.

- **API Mediation Layer (single-service deployment)** 

    In the recommended single-service deployment, the Gateway, Discovery Service, API Catalog, and Caching Service run together in one address space, so you configure a single set of TLS settings.
    - Exposes an external HTTPS port for API Clients and web browsers.
    - Exposes an internal HTTPS port for service registration and internal communication.
    - Requires a keystore or SAF keyring with a server certificate. Because API ML serves web UIs, use a certificate that external API Clients and web browsers trust.
    - Requires a truststore or SAF keyring that contains the certificates needed to trust downstream API Services. When certificate verification of services is enabled, the truststore or SAF keyring must also contain the certificates that registering services present.

<details>
<summary>Click here for TLS requirements of each component in multi-service deployment.</summary>

When you run API ML components as separate services, configure each component with its own keystore, truststore, and HTTPS port.

- **Gateway Service**
    - Exposes an external HTTPS port.
    - Requires a keystore or SAF keyring with a server certificate that is trusted by external API Clients and web browsers, because the Gateway serves web UIs.
    - Requires a truststore or SAF keyring that contains the certificates needed to trust downstream API Services.

- **API Catalog**
    - Exposes an internal HTTPS port.
    - Requires a keystore or SAF keyring with a server certificate that the API Gateway trusts. External clients do not need to trust this certificate.

- **Discovery Service**
    - Exposes an internal HTTPS port.
    - Requires a keystore or SAF keyring with a server certificate.
    - Requires a truststore or SAF keyring that contains the certificates needed to trust registering API Services.

</details>

- **API Service**
    - Exposes an HTTPS port.
    - Requires a keystore or SAF keyring with a server certificate and a client certificate. These can be the same certificate. The Gateway must trust the server certificate, and the Discovery Service must trust the client certificate.
    - Requires a truststore or SAF keyring that contains the certificates needed to trust both the Gateway and the Discovery Service.

## Setting ciphers for API ML services

You can override the ciphers that the HTTPS servers in API ML services use by configuring properties of the Gateway, the Discovery Service, and the API Catalog.

The default value for each service is in the [application.yml](https://github.com/zowe/api-layer/blob/v3.x.x/gateway-service/src/main/resources/application.yml) file. The default configuration is packaged in `.jar` files.

### Configuring ciphers in the `zowe.yaml` file

Set the ciphers in the `zowe.yaml` file. The `ciphers` property must be a YAML array of strings. If you specify a single comma-separated string, the `zowe.yaml` schema validation fails.

```yaml
zowe:
  network:
    server:
      tls:
        # Array in item list form
        ciphers:
          - <cipher-1>
          - <cipher-2>
    client:
      tls:
        # Array in square brackets
        ciphers: [ '<cipher-1>', '<cipher-2>' ]
```

Both forms are valid YAML arrays, and you can use either form for `server` and `client`. Specify the property only once per `tls` section. The following example is **not** valid:

```yaml
zowe:
  network:
    server:
      tls:
        # Invalid: a single string is not an array
        ciphers: "<cipher-1>,<cipher-2>"
```

:::note
* If you do not set the client ciphers, they default to the server ciphers.
* You can also set the ciphers at the following locations:
    * `components.gateway.zowe.network.*` for the API Gateway (all components)
    * `components.apiml.zowe.network.*` for single-service deployments
* If ciphers are set in more than one location, the first value found takes precedence, in this order:
    1. Component-level settings
    2. `components.gateway.zowe.network.*`
    3. `zowe.network.*`
* Set `minTls` and `maxTls` under the same `tls` keys as `ciphers`.

For the full list of properties, see the [Zowe YAML configuration file reference](../../appendix/zowe-yaml-configuration.md).
:::

### Overriding ciphers on localhost (development)

Modify the respective YAML files in your local configuration directory, such as [config/local/gateway-service.yml](https://github.com/zowe/api-layer/blob/master/config/local/gateway-service.yml). You can modify other YAML files in the same way for development purposes.

### Default cipher suite order

API ML services use the following cipher order by default:

```
TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256,TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256,
TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384,TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384,
TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA256,TLS_ECDHE_ECDSA_WITH_AES_128_CBC_SHA256,
TLS_ECDHE_ECDSA_WITH_AES_256_CBC_SHA384,TLS_AES_128_GCM_SHA256,TLS_AES_256_GCM_SHA384
```
 
:::note
* Ensure that the version of Java you use is compatible with the default cipher set.
* Only IANA cipher names are supported. For more information, see [Cipher Suites](https://wiki.mozilla.org/Security/Server_Side_TLS#Cipher_suites) or [List of Ciphers](https://testssl.sh/openssl-iana.mapping.html).
:::


