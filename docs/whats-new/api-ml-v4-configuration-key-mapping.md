# API ML configuration key mapping for Zowe V4

In Zowe V4, API Mediation Layer (API ML) runs only as the single-service `apiml` component. The Gateway, Discovery Service, ZAAS, API Catalog, and Caching Service are no longer delivered as separate components. Configure API ML in the `components.apiml` section of your `zowe.yaml` file.

Use this article to move API ML settings from the Zowe V3 component sections (`components.gateway`, `components.discovery`, `components.zaas`, `components.api-catalog`, and `components.caching-service`) to `components.apiml`.

:::info Required roles: system programmer, system administrator
:::

## How API ML resolves a configuration key in Zowe V4

For each setting, API ML uses the first value that is set, in the following order:

1. The `components.apiml` key.
2. The deprecated Zowe V3 key listed in [Keys with a deprecated fallback](#keys-with-a-deprecated-fallback). When API ML uses a deprecated key, it writes one warning per key to the job log during startup:

   ```
   WARN: The configuration key <deprecated variable> is deprecated. Use <V4 variable> (<V4 key>) instead.
   ```

   The warning names the environment variables that Zowe generates from `zowe.yaml`. For example, `components.gateway.apiml.security.auth.provider` becomes `ZWE_components_gateway_apiml_security_auth_provider`, and the matching `components.apiml` key becomes `ZWE_configs_apiml_security_auth_provider`.
3. The default value.

:::caution Precedence changed in Zowe V4
In the Zowe V3 single-service deployment, most `components.gateway`, `components.discovery`, `components.api-catalog`, and `components.caching-service` keys took precedence over the matching `components.apiml` keys. In Zowe V4, `components.apiml` takes precedence. If your `zowe.yaml` sets the same setting in both sections with different values, the `components.apiml` value takes effect after the upgrade.
:::

Keys in the `apiml` section have the `apiml` segment twice, for example `components.apiml.apiml.security.auth.provider`. The first `apiml` is the component name and the second `apiml` is the start of the API ML property name. This is intentional.

## Migrating your zowe.yaml file

1. For each key in the following tables that is set in your `zowe.yaml` file, set the value on the Zowe V4 key, and then remove the Zowe V3 key. Also check the `haInstances.<ha-instance>.components` sections, which use the same keys.
2. Remove the keys listed in [Keys with no equivalent in Zowe V4](#keys-with-no-equivalent-in-zowe-v4).
3. Review [Zowe V3 keys that are still read directly](#zowe-v3-keys-that-are-still-read-directly) before you remove `components.gateway` or `components.discovery` completely.
4. Start Zowe and search the API ML job log for `WARN: The configuration key`. When no such message is written, API ML no longer depends on deprecated keys.

**Example: Zowe V3 configuration**

```yaml
components:
  apiml:
    enabled: true
  gateway:
    apiml:
      security:
        auth:
          provider: saf
        x509:
          enabled: true
  api-catalog:
    apiml:
      catalog:
        hide:
          serviceInfo: true
  caching-service:
    storage:
      mode: infinispan
      infinispan:
        jgroups:
          port: 7600
```

**Example: Equivalent Zowe V4 configuration**

```yaml
components:
  apiml:
    enabled: true
    apiml:
      security:
        auth:
          provider: saf
        x509:
          enabled: true
      catalog:
        hide:
          serviceInfo: true
      storage:
        mode: infinispan
        infinispan:
          jgroups:
            port: 7600
```

## Keys with a deprecated fallback

API ML still reads the following Zowe V3 keys when the matching Zowe V4 key is not set. Move each value to the Zowe V4 key.

### Gateway keys (`components.gateway`)

| Zowe V3 key (deprecated) | Zowe V4 key | Default |
|---|---|---|
| `components.gateway.apiml.connection.idleConnectionTimeoutSeconds` | `components.apiml.apiml.connection.idleConnectionTimeoutSeconds` | `5` |
| `components.gateway.apiml.connection.timeToLive` | `components.apiml.apiml.connection.timeToLive` | `10000` |
| `components.gateway.apiml.connection.timeout` | `components.apiml.apiml.connection.timeout` | `60000` |
| `components.gateway.apiml.gateway.rateLimiterCapacity` | `components.apiml.apiml.gateway.rateLimiterCapacity` | `20` |
| `components.gateway.apiml.gateway.rateLimiterRefillDuration` | `components.apiml.apiml.gateway.rateLimiterRefillDuration` | `1` |
| `components.gateway.apiml.gateway.rateLimiterTokens` | `components.apiml.apiml.gateway.rateLimiterTokens` | `20` |
| `components.gateway.apiml.gateway.registry.cachePeriodSec` | `components.apiml.apiml.gateway.registry.cachePeriodSec` | `120` |
| `components.gateway.apiml.gateway.registry.enabled` | `components.apiml.apiml.gateway.registry.enabled` | `false` |
| `components.gateway.apiml.gateway.registry.maxSimultaneousRequests` | `components.apiml.apiml.gateway.registry.maxSimultaneousRequests` | `20` |
| `components.gateway.apiml.gateway.registry.metadataKeyAllowList` | `components.apiml.apiml.gateway.registry.metadataKeyAllowList` | — |
| `components.gateway.apiml.gateway.registry.refreshIntervalMs` | `components.apiml.apiml.gateway.registry.refreshIntervalMs` | `30000` |
| `components.gateway.apiml.gateway.servicesToDisableRetry` | `components.apiml.apiml.gateway.servicesToDisableRetry` | — |
| `components.gateway.apiml.gateway.servicesToLimitRequestRate` | `components.apiml.apiml.gateway.servicesToLimitRequestRate` | — |
| `components.gateway.apiml.health.protected` | `components.apiml.apiml.health.protected` | `true` |
| `components.gateway.apiml.security.allowtokenrefresh` | `components.apiml.apiml.security.allowtokenrefresh` | `false` |
| `components.gateway.apiml.security.auth.jwt.customAuthHeader` | `components.apiml.apiml.security.auth.jwt.customAuthHeader` | — |
| `components.gateway.apiml.security.auth.passticket.customAuthHeader` | `components.apiml.apiml.security.auth.passticket.customAuthHeader` | — |
| `components.gateway.apiml.security.auth.passticket.customUserHeader` | `components.apiml.apiml.security.auth.passticket.customUserHeader` | — |
| `components.gateway.apiml.security.auth.provider` | `components.apiml.apiml.security.auth.provider` | `zosmf` |
| `components.gateway.apiml.security.auth.uniqueCookie` | `components.apiml.apiml.security.auth.uniqueCookie` | `false` |
| `components.gateway.apiml.security.auth.zosmf.jwtAutoconfiguration` | `components.apiml.apiml.security.auth.zosmf.jwtAutoconfiguration` | `jwt` |
| `components.gateway.apiml.security.auth.zosmf.serviceId` | `components.apiml.apiml.security.auth.zosmf.serviceId` | `ibmzosmf` |
| `components.gateway.apiml.security.authorization.endpoint.enabled` | `components.apiml.apiml.security.authorization.endpoint.enabled` | `false` |
| `components.gateway.apiml.security.authorization.endpoint.url` | `components.apiml.apiml.security.authorization.endpoint.url` | Derived from the API ML host and port |
| `components.gateway.apiml.security.authorization.provider` | `components.apiml.apiml.security.authorization.provider` | `native` |
| `components.gateway.apiml.security.authorization.resourceClass` | `components.apiml.apiml.security.authorization.resourceClass` | `ZOWE` |
| `components.gateway.apiml.security.authorization.resourceNamePrefix` | `components.apiml.apiml.security.authorization.resourceNamePrefix` | `APIML.` |
| `components.gateway.apiml.security.enableStrictUrlValidation` | `components.apiml.apiml.security.enableStrictUrlValidation` | `true` |
| `components.gateway.apiml.security.jwtInitializerTimeout` | `components.apiml.apiml.security.jwtInitializerTimeout` | `5` |
| `components.gateway.apiml.security.jwtVerificationKeyAliases` | `components.apiml.apiml.security.jwtVerificationKeyAliases` | — |
| `components.gateway.apiml.security.oidc.enabled` | `components.apiml.apiml.security.oidc.enabled` | `false` |
| `components.gateway.apiml.security.oidc.identityMapperUrl` | `components.apiml.apiml.security.oidc.identityMapperUrl` | Derived from the API ML host and port |
| `components.gateway.apiml.security.oidc.identityMapperUser` | `components.apiml.apiml.security.oidc.identityMapperUser` | `ZWESVUSR` |
| `components.gateway.apiml.security.oidc.jwks.refreshInternalHours` | `components.apiml.apiml.security.oidc.jwks.refreshInternalHours` | `1` |
| `components.gateway.apiml.security.oidc.jwks.uri` | `components.apiml.apiml.security.oidc.jwks.uri` | — |
| `components.gateway.apiml.security.oidc.registry` | `components.apiml.apiml.security.oidc.registry` | — |
| `components.gateway.apiml.security.oidc.userIdField` | `components.apiml.apiml.security.oidc.userIdField` | `sub` |
| `components.gateway.apiml.security.oidc.userInfo.uri` | `components.apiml.apiml.security.oidc.userInfo.uri` | — |
| `components.gateway.apiml.security.oidc.validationType` | `components.apiml.apiml.security.oidc.validationType` | `JWK` |
| `components.gateway.apiml.security.personalAccessToken.cutoverDate` | `components.apiml.apiml.security.personalAccessToken.cutoverDate` | — |
| `components.gateway.apiml.security.personalAccessToken.cutoverSkewAllowanceSeconds` | `components.apiml.apiml.security.personalAccessToken.cutoverSkewAllowanceSeconds` | `300` |
| `components.gateway.apiml.security.personalAccessToken.enabled` | `components.apiml.apiml.security.personalAccessToken.enabled` | `false` |
| `components.gateway.apiml.security.personalAccessToken.maxScopes` | `components.apiml.apiml.security.personalAccessToken.maxScopes` | `64` |
| `components.gateway.apiml.security.personalAccessToken.revocationLookupBatchKeys` | `components.apiml.apiml.security.personalAccessToken.revocationLookupBatchKeys` | `66` |
| `components.gateway.apiml.security.personalAccessToken.revokeRuleSkewAllowanceMillis` | `components.apiml.apiml.security.personalAccessToken.revokeRuleSkewAllowanceMillis` | `60000` |
| `components.gateway.apiml.security.rauditx.oidcSourceUserPaths` | `components.apiml.apiml.security.rauditx.oidcSourceUserPaths` | `sub` |
| `components.gateway.apiml.security.rauditx.onOidcUserIsMapped` | `components.apiml.apiml.security.rauditx.onOidcUserIsMapped` | `false` |
| `components.gateway.apiml.security.saf.provider` | `components.apiml.apiml.security.saf.provider` | `rest` |
| `components.gateway.apiml.security.saf.urls.authenticate` | `components.apiml.apiml.security.saf.urls.authenticate` | Derived from the API ML host and port |
| `components.gateway.apiml.security.saf.urls.verify` | `components.apiml.apiml.security.saf.urls.verify` | Derived from the API ML host and port |
| `components.gateway.apiml.security.secFetch.enabled` | `components.apiml.apiml.security.secFetch.enabled` | `true` |
| `components.gateway.apiml.security.useInternalMapper` | `components.apiml.apiml.security.useInternalMapper` | `true` |
| `components.gateway.apiml.security.x509.acceptForwardedCert` | `components.apiml.apiml.security.x509.acceptForwardedCert` | `false` |
| `components.gateway.apiml.security.x509.certificatesUrl` | `components.apiml.apiml.security.x509.certificatesUrl` | — |
| `components.gateway.apiml.security.x509.certificatesUrls` | `components.apiml.apiml.security.x509.certificatesUrls` | — |
| `components.gateway.apiml.security.x509.enabled` | `components.apiml.apiml.security.x509.enabled` | `false` |
| `components.gateway.apiml.security.x509.externalMapperUrl` | `components.apiml.apiml.security.x509.externalMapperUrl` | Derived from the API ML host and port |
| `components.gateway.apiml.security.x509.externalMapperUser` | `components.apiml.apiml.security.x509.externalMapperUser` | `ZWESVUSR` |
| `components.gateway.apiml.security.x509.registry.allowedUsers` | `components.apiml.apiml.security.x509.registry.allowedUsers` | — |
| `components.gateway.apiml.service.corsAllowedMethods` | `components.apiml.apiml.service.corsAllowedMethods` | `GET,HEAD,POST,PATCH,DELETE,PUT,OPTIONS` |
| `components.gateway.apiml.service.corsDefaultAllowedHeaders` | `components.apiml.apiml.service.corsDefaultAllowedHeaders` | — |
| `components.gateway.apiml.service.corsDefaultAllowedOrigins` | `components.apiml.apiml.service.corsDefaultAllowedOrigins` | — |
| `components.gateway.apiml.service.corsEnabled` | `components.apiml.apiml.service.corsEnabled` | `false` |
| `components.gateway.apiml.service.ipAddress` | `components.apiml.apiml.service.ipAddress` | `zowe.network.server.listenAddresses[0]` <br />No startup warning. |
| `components.gateway.apimlId` | `components.apiml.apimlId` | — |
| `components.gateway.debug` | `components.apiml.debug` | `false` |
| `components.gateway.heap.init` | `components.apiml.heap.init` | `32` |
| `components.gateway.heap.max` | `components.apiml.heap.max` | `512` |
| `components.gateway.logging.level` | `components.apiml.logging.level` | `info` |
| `components.gateway.port` | `components.apiml.port` | `7554` |
| `components.gateway.server.maxConnectionsPerRoute` | `components.apiml.server.maxConnectionsPerRoute` | `100` |
| `components.gateway.server.maxTotalConnections` | `components.apiml.server.maxTotalConnections` | `1000` |
| `components.gateway.server.ssl.enabled` | `components.apiml.server.ssl.enabled` | `true` |
| `components.gateway.server.webSocket.asyncWriteTimeout` | `components.apiml.server.webSocket.asyncWriteTimeout` | `60000` |
| `components.gateway.server.webSocket.connectTimeout` | `components.apiml.server.webSocket.connectTimeout` | `45000` |
| `components.gateway.server.webSocket.maxIdleTimeout` | `components.apiml.server.webSocket.maxIdleTimeout` | `3600000` |
| `components.gateway.server.webSocket.requestBufferSize` | `components.apiml.server.webSocket.requestBufferSize` | `8192` |
| `components.gateway.spring.profiles.active` | `components.apiml.spring.profiles.active` | — |
| `components.gateway.sslDebug` | `components.apiml.sslDebug` | — |
| `components.gateway.zowe.network.client.tls.ciphers` | `components.apiml.zowe.network.client.tls.ciphers` | `zowe.network.client.tls.ciphers` <br />No startup warning. |
| `components.gateway.zowe.network.server.tls.ciphers` | `components.apiml.zowe.network.server.tls.ciphers` | `zowe.network.server.tls.ciphers` <br />No startup warning. |

### Discovery Service keys (`components.discovery`)

| Zowe V3 key (deprecated) | Zowe V4 key | Default |
|---|---|---|
| `components.discovery.apiml.discovery.password` | `components.apiml.apiml.discovery.password` | — <br />No startup warning. |
| `components.discovery.apiml.discovery.serviceIdPrefixReplacer` | `components.apiml.apiml.discovery.serviceIdPrefixReplacer` | — |
| `components.discovery.apiml.discovery.userid` | `components.apiml.apiml.discovery.userid` | — <br />No startup warning. |
| `components.discovery.apiml.security.domains.onlyWarn` | `components.apiml.apiml.security.domains.onlyWarn` | `false` |
| `components.discovery.apiml.security.domains.portValidationDisabled` | `components.apiml.apiml.security.domains.portValidationDisabled` | `false` |
| `components.discovery.port` | `components.apiml.apiml.internal.discovery.port` | `7553` |
| `components.discovery.server.ssl.enabled` | `components.apiml.server.ssl.enabled` | `true` |
| `components.discovery.sslDebug` | `components.apiml.sslDebug` | — |

### API Catalog keys (`components.api-catalog`)

| Zowe V3 key (deprecated) | Zowe V4 key | Default |
|---|---|---|
| `components.api-catalog.apiml.catalog.customStyle.backgroundColor` | `components.apiml.apiml.catalog.customStyle.backgroundColor` | — |
| `components.api-catalog.apiml.catalog.customStyle.docLink` | `components.apiml.apiml.catalog.customStyle.docLink` | — |
| `components.api-catalog.apiml.catalog.customStyle.fontFamily` | `components.apiml.apiml.catalog.customStyle.fontFamily` | — |
| `components.api-catalog.apiml.catalog.customStyle.headerColor` | `components.apiml.apiml.catalog.customStyle.headerColor` | — |
| `components.api-catalog.apiml.catalog.customStyle.logo` | `components.apiml.apiml.catalog.customStyle.logo` | — |
| `components.api-catalog.apiml.catalog.customStyle.textColor` | `components.apiml.apiml.catalog.customStyle.textColor` | — |
| `components.api-catalog.apiml.catalog.customStyle.titlesColor` | `components.apiml.apiml.catalog.customStyle.titlesColor` | — |
| `components.api-catalog.apiml.catalog.hide.serviceInfo` | `components.apiml.apiml.catalog.hide.serviceInfo` | `false` |
| `components.api-catalog.apiml.security.domains.allowAnyApiDocUrl` | `components.apiml.apiml.security.domains.allowAnyApiDocUrl` | `false` |

### Caching Service keys (`components.caching-service`)

| Zowe V3 key (deprecated) | Zowe V4 key | Default |
|---|---|---|
| `components.caching-service.storage.infinispan.distributedSyncTimeoutSecs` | `components.apiml.apiml.storage.infinispan.distributedSyncTimeoutSecs` | `360` |
| `components.caching-service.storage.infinispan.initialHosts` | `components.apiml.apiml.storage.infinispan.initialHosts` | — |
| `components.caching-service.storage.infinispan.jgroups.host` | `components.apiml.apiml.storage.infinispan.jgroups.host` | `localhost` |
| `components.caching-service.storage.infinispan.jgroups.keyExchange.port` | `components.apiml.apiml.storage.infinispan.jgroups.keyExchange.port` | `7601` |
| `components.caching-service.storage.infinispan.jgroups.keyExchange.socketTimeout` | `components.apiml.apiml.storage.infinispan.jgroups.keyExchange.socketTimeout` | `5000` |
| `components.caching-service.storage.infinispan.jgroups.port` | `components.apiml.apiml.storage.infinispan.jgroups.port` | `7600` |
| `components.caching-service.storage.infinispan.jgroups.tcp.diag.enabled` | `components.apiml.apiml.storage.infinispan.jgroups.tcp.diag.enabled` | `false` |
| `components.caching-service.storage.infinispan.numSegments` | `components.apiml.apiml.storage.infinispan.numSegments` | `256` |
| `components.caching-service.storage.infinispan.revocationStore.maxCount` | `components.apiml.apiml.storage.infinispan.revocationStore.maxCount` | `100000` |
| `components.caching-service.storage.infinispan.revocationStore.sizeWarningThreshold` | `components.apiml.apiml.storage.infinispan.revocationStore.sizeWarningThreshold` | `50000` |
| `components.caching-service.storage.infinispan.standalone` | `components.apiml.apiml.storage.infinispan.standalone` | `false` |
| `components.caching-service.storage.infinispan.useVirtualThreads` | `components.apiml.apiml.storage.infinispan.useVirtualThreads` | `false` |
| `components.caching-service.storage.maxQueryKeys` | `components.apiml.apiml.storage.maxQueryKeys` | `66` |
| `components.caching-service.storage.mode` | `components.apiml.apiml.storage.mode` | `infinispan` |

### Earlier `components.apiml` paths

In Zowe V3, API ML read the Caching Service storage settings and the internal Discovery Service port from `components.apiml.storage.*` and `components.apiml.internal.discovery.port`. Zowe V4 reads these settings from the paths that the API ML configuration schema defines, under `components.apiml.apiml`. The earlier paths still work as deprecated fallbacks.

| Zowe V3 key (deprecated) | Zowe V4 key | Default |
|---|---|---|
| `components.apiml.internal.discovery.port` | `components.apiml.apiml.internal.discovery.port` | `7553` |
| `components.apiml.storage.infinispan.distributedSyncTimeoutSecs` | `components.apiml.apiml.storage.infinispan.distributedSyncTimeoutSecs` | `360` |
| `components.apiml.storage.infinispan.initialHosts` | `components.apiml.apiml.storage.infinispan.initialHosts` | — |
| `components.apiml.storage.infinispan.jgroups.host` | `components.apiml.apiml.storage.infinispan.jgroups.host` | `localhost` |
| `components.apiml.storage.infinispan.jgroups.keyExchange.port` | `components.apiml.apiml.storage.infinispan.jgroups.keyExchange.port` | `7601` |
| `components.apiml.storage.infinispan.jgroups.keyExchange.socketTimeout` | `components.apiml.apiml.storage.infinispan.jgroups.keyExchange.socketTimeout` | `5000` |
| `components.apiml.storage.infinispan.jgroups.port` | `components.apiml.apiml.storage.infinispan.jgroups.port` | `7600` |
| `components.apiml.storage.infinispan.jgroups.tcp.diag.enabled` | `components.apiml.apiml.storage.infinispan.jgroups.tcp.diag.enabled` | `false` |
| `components.apiml.storage.infinispan.numSegments` | `components.apiml.apiml.storage.infinispan.numSegments` | `256` |
| `components.apiml.storage.infinispan.revocationStore.maxCount` | `components.apiml.apiml.storage.infinispan.revocationStore.maxCount` | `100000` |
| `components.apiml.storage.infinispan.revocationStore.sizeWarningThreshold` | `components.apiml.apiml.storage.infinispan.revocationStore.sizeWarningThreshold` | `50000` |
| `components.apiml.storage.infinispan.standalone` | `components.apiml.apiml.storage.infinispan.standalone` | `false` |
| `components.apiml.storage.infinispan.useVirtualThreads` | `components.apiml.apiml.storage.infinispan.useVirtualThreads` | `false` |
| `components.apiml.storage.maxQueryKeys` | `components.apiml.apiml.storage.maxQueryKeys` | `66` |
| `components.apiml.storage.mode` | `components.apiml.apiml.storage.mode` | `infinispan` |

## Keys from the multi-service deployment without a fallback

If you ran API ML in the Zowe V3 multi-service deployment, API ML in Zowe V4 ignores settings in the `components.zaas`, `components.discovery`, `components.api-catalog`, and `components.caching-service` sections that are not listed in [Keys with a deprecated fallback](#keys-with-a-deprecated-fallback). API ML does not write a warning for these keys. Set each value on the Zowe V4 key with the same path under `components.apiml`.

For example, move `components.zaas.apiml.security.auth.provider` to `components.apiml.apiml.security.auth.provider`, and move `components.api-catalog.heap.max` to `components.apiml.heap.max`.

When several Zowe V3 services set different values for the same key, choose the value that matches how you use the single API ML service.

| Zowe V4 key | Zowe V3 multi-service sections that set it |
|---|---|
| `components.apiml.apiml.connection.idleConnectionTimeoutSeconds` | `components.zaas` |
| `components.apiml.apiml.connection.timeToLive` | `components.zaas` |
| `components.apiml.apiml.connection.timeout` | `components.zaas` |
| `components.apiml.apiml.health.protected` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.zaas` |
| `components.apiml.apiml.security.allowtokenrefresh` | `components.zaas` |
| `components.apiml.apiml.security.auth.provider` | `components.zaas` |
| `components.apiml.apiml.security.auth.uniqueCookie` | `components.zaas` |
| `components.apiml.apiml.security.auth.zosmf.jwtAutoconfiguration` | `components.zaas` |
| `components.apiml.apiml.security.auth.zosmf.serviceId` | `components.zaas` |
| `components.apiml.apiml.security.authorization.endpoint.enabled` | `components.zaas` |
| `components.apiml.apiml.security.authorization.endpoint.url` | `components.zaas` |
| `components.apiml.apiml.security.authorization.provider` | `components.api-catalog`, `components.zaas` |
| `components.apiml.apiml.security.authorization.resourceClass` | `components.zaas` |
| `components.apiml.apiml.security.authorization.resourceNamePrefix` | `components.zaas` |
| `components.apiml.apiml.security.domains.onlyWarn` | `components.api-catalog` |
| `components.apiml.apiml.security.domains.portValidationDisabled` | `components.api-catalog` |
| `components.apiml.apiml.security.jwtInitializerTimeout` | `components.zaas` |
| `components.apiml.apiml.security.jwtVerificationKeyAliases` | `components.zaas` |
| `components.apiml.apiml.security.oidc.enabled` | `components.zaas` |
| `components.apiml.apiml.security.oidc.identityMapperUrl` | `components.zaas` |
| `components.apiml.apiml.security.oidc.identityMapperUser` | `components.zaas` |
| `components.apiml.apiml.security.oidc.jwks.refreshInternalHours` | `components.zaas` |
| `components.apiml.apiml.security.oidc.jwks.uri` | `components.zaas` |
| `components.apiml.apiml.security.oidc.registry` | `components.zaas` |
| `components.apiml.apiml.security.oidc.userIdField` | `components.zaas` |
| `components.apiml.apiml.security.oidc.userInfo.uri` | `components.zaas` |
| `components.apiml.apiml.security.oidc.validationType` | `components.zaas` |
| `components.apiml.apiml.security.personalAccessToken.cutoverDate` | `components.zaas` |
| `components.apiml.apiml.security.personalAccessToken.cutoverSkewAllowanceSeconds` | `components.zaas` |
| `components.apiml.apiml.security.personalAccessToken.enabled` | `components.zaas` |
| `components.apiml.apiml.security.personalAccessToken.maxScopes` | `components.zaas` |
| `components.apiml.apiml.security.personalAccessToken.revocationLookupBatchKeys` | `components.zaas` |
| `components.apiml.apiml.security.personalAccessToken.revokeRuleSkewAllowanceMillis` | `components.zaas` |
| `components.apiml.apiml.security.saf.provider` | `components.zaas` |
| `components.apiml.apiml.security.saf.urls.authenticate` | `components.zaas` |
| `components.apiml.apiml.security.saf.urls.verify` | `components.zaas` |
| `components.apiml.apiml.security.useInternalMapper` | `components.zaas` |
| `components.apiml.apiml.security.x509.acceptForwardedCert` | `components.zaas` |
| `components.apiml.apiml.security.x509.enabled` | `components.zaas` |
| `components.apiml.apiml.security.x509.externalMapperUrl` | `components.zaas` |
| `components.apiml.apiml.security.x509.externalMapperUser` | `components.zaas` |
| `components.apiml.apiml.service.corsEnabled` | `components.zaas` |
| `components.apiml.apiml.service.ssl.ciphers` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.gateway`, `components.zaas` |
| `components.apiml.apiml.service.ssl.enabled.protocols` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.gateway`, `components.zaas` |
| `components.apiml.apiml.service.ssl.protocol` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.gateway`, `components.zaas` |
| `components.apiml.debug` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.zaas` |
| `components.apiml.heap.init` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.zaas` |
| `components.apiml.heap.max` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.zaas` |
| `components.apiml.logging.level` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.zaas` |
| `components.apiml.server.ssl.enabled` | `components.api-catalog`, `components.caching-service`, `components.zaas` |
| `components.apiml.sslDebug` | `components.api-catalog`, `components.caching-service`, `components.zaas` |
| `components.apiml.zowe.network.server.listenAddresses` | `components.api-catalog`, `components.caching-service`, `components.discovery`, `components.gateway`, `components.zaas` |
| `components.apiml.certificate.*` | `components.<service>.certificate.*`, where `<service>` is `gateway`, `discovery`, `zaas`, `api-catalog`, or `caching-service` |
| `components.apiml.jvm.*` | `components.<service>.jvm.*`, where `<service>` is `gateway`, `discovery`, `zaas`, `api-catalog`, or `caching-service` |

## Keys with no equivalent in Zowe V4

Remove the following keys from your `zowe.yaml` file. API ML in Zowe V4 does not use them.

| Zowe V3 key | Reason |
|---|---|
| `components.zaas.enabled`, `components.api-catalog.enabled`, `components.caching-service.enabled` | The services run inside the `apiml` component. Use `components.apiml.enabled`. |
| `components.zaas.port`, `components.api-catalog.port`, `components.caching-service.port` | The services do not have their own ports. API ML listens on `components.apiml.port`. |
| `components.caching-service.storage.mode` values `inMemory`, `VSAM`, and `redis` | Infinispan is the only storage in Zowe V4. Set `components.apiml.apiml.storage.mode` to `infinispan` or remove the key. |
| `components.caching-service.storage.size`, `components.caching-service.storage.evictionStrategy` | These keys applied only to the `inMemory` and `VSAM` storage. |
| `components.caching-service.storage.vsam.*` | VSAM storage is removed. |
| `components.caching-service.storage.redis.*` | Redis storage is removed. |
| `components.caching-service.storage.infinispan.persistence.*` | These keys were used only for the data migration of the multi-service Caching Service. |
| `apiml.security.auth.zaasLoginEndpoint`, `zaasLogoutEndpoint`, `zaasQueryEndpoint`, `zaasTicketEndpoint`, `zaasAccessTokenEndpoint`, `zaasRevokeMultipleAccessTokens`, `zaasEvictAccessTokensAndRules`, `zaasRefreshEndpoint`, `serviceLoginEndpoint`, `serviceLogoutEndpoint` | These properties were used only by the multi-service deployment. If any of them is still set, API ML fails to start. |
| `components.gateway.apiml.security.forwardHeader.trustedProxies` | This setting is not supported in Zowe V4. |
| `components.gateway.apiml.service.http.userId`, `components.gateway.apiml.service.http.password`, and the same keys under `components.zaas` and `components.caching-service` | These settings are not supported in Zowe V4. |
| `components.zaas.apiml.security.personalAccessToken.revocationLookupCircuitOpenMillis`, `components.zaas.apiml.security.personalAccessToken.revocationLookupFailureThreshold` | These settings are not supported in Zowe V4. |
| `components.zaas.apiml.security.oidc.clientId`, `components.zaas.apiml.security.oidc.clientSecret` | These settings are not supported in Zowe V4. |
| `components.gateway.apiml.httpclient.ssl.enabled.protocols` | This setting is not supported in Zowe V4. To limit the TLS protocols that API ML uses for outbound connections, set `zowe.network.client.tls.minTls` and `zowe.network.client.tls.maxTls`. |


## Zowe V3 keys that are still read directly

Some Zowe V3 keys are still read directly, without the fallback to the Zowe V4 key. Keep the following keys and set them to the same values as their Zowe V4 equivalents. When both keys have the same value, API ML uses the Zowe V4 key and does not write a warning.

| Zowe V3 key | Read by | Zowe V4 key with the same value |
|---|---|---|
| `components.discovery.enabled`, `components.discovery.port` | `zwe`, to build the list of Discovery Service URLs that API ML instances use to find each other, including in high availability | `components.apiml.apiml.internal.discovery.port` |
| `components.gateway.port`, `components.discovery.port` | `zwe`, to generate AT-TLS rules | `components.apiml.port`, `components.apiml.apiml.internal.discovery.port` |
| `components.gateway.apiml.security.auth.provider`, `components.gateway.apiml.security.auth.zosmf.jwtAutoconfiguration` | `zwe validate zosmf jwt` | `components.apiml.apiml.security.auth.provider`, `components.apiml.apiml.security.auth.zosmf.jwtAutoconfiguration` |
| `components.gateway.spring.security.oauth2.client.*` | The API Catalog, to list the OIDC providers on its login page | `components.apiml.spring.security.oauth2.client.*`, which configures the OIDC client in API ML |

## Related topics

- [Important updates in Zowe V4](./breaking-changes-v4.md)
- [Zowe YAML configuration file reference](../appendix/zowe-yaml-configuration.md)
