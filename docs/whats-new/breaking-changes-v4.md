# Important updates in Zowe V4

Zowe V4 brings a range of major changes in Zowe functionality, including *breaking changes*, or modifications that require updates to avoid disruptions in your applications.

Review this article for details about changes to various Zowe components that are introduced in Zowe V4, and any required actions you need to take.

:::note
This page is a placeholder. Breaking changes are added to this page as they are confirmed for the Zowe V4 release.
:::

## Zowe installation and packaging

## Zowe Application Framework

## API Mediation Layer (API ML)

### Breaking changes

| Change in Zowe V4 | Required action |
|---|---|
| API ML runs only as the single-service `apiml` component. The multi-service deployment is removed, and the Gateway, Discovery Service, ZAAS, API Catalog, and Caching Service are no longer delivered as separate components. | If you use the multi-service deployment, set `components.apiml.enabled: true` and remove the `enabled` keys of `components.gateway`, `components.discovery`, `components.zaas`, `components.api-catalog`, and `components.caching-service`. Update AT-TLS rules, firewall rules, and monitoring to use the single API ML address space. |
| API ML reads its configuration from `components.apiml` in `zowe.yaml`. The `components.apiml` keys now take precedence over the Zowe V3 keys in `components.gateway`, `components.discovery`, `components.api-catalog`, and `components.caching-service`, which are deprecated. API ML writes a warning to the job log for each deprecated key that it uses. | Move your API ML settings to `components.apiml`. For the key-by-key mapping, see [API ML configuration key mapping for Zowe V4](./api-ml-v4-configuration-key-mapping.md). |
| Infinispan is the only storage of the Caching Service. The `inMemory`, `VSAM`, and `redis` storage modes and the `storage.size`, `storage.evictionStrategy`, and `storage.vsam.*` keys are removed. | Set `components.apiml.apiml.storage.mode` to `infinispan` or remove the key. Remove the VSAM and Redis configuration from `zowe.yaml`. API ML in Zowe V4 does not read data stored in VSAM or Redis. |
| The API ML authentication endpoint properties `apiml.security.auth.zaasLoginEndpoint`, `zaasLogoutEndpoint`, `zaasQueryEndpoint`, `zaasTicketEndpoint`, `zaasAccessTokenEndpoint`, `zaasRevokeMultipleAccessTokens`, `zaasEvictAccessTokensAndRules`, `zaasRefreshEndpoint`, `serviceLoginEndpoint`, and `serviceLogoutEndpoint` are removed. | Remove these properties from your configuration. If any of them is still set, API ML fails to start. |
| The following Zowe V3 settings are not supported in Zowe V4: `forwardHeader.trustedProxies`, `apiml.service.http.userId` and `apiml.service.http.password`, the ZAAS settings `personalAccessToken.revocationLookupCircuitOpenMillis`, `personalAccessToken.revocationLookupFailureThreshold`, `oidc.clientId`, and `oidc.clientSecret`, and `components.gateway.apiml.httpclient.ssl.enabled.protocols`. | Remove these settings from `zowe.yaml`. To limit the TLS protocols of outbound connections, use `zowe.network.client.tls.minTls` and `zowe.network.client.tls.maxTls`. For the full key names, see [Keys with no equivalent in Zowe V4](./api-ml-v4-configuration-key-mapping.md#keys-with-no-equivalent-in-zowe-v4). |
| The Micronaut enabler and its sample application are no longer delivered. The API Catalog onboarding wizard no longer offers the Micronaut enabler. | Onboard services that use the Micronaut enabler with another method, for example the [Plain Java enabler](../extend/extend-apiml/onboard-plain-java-enabler.md) or a [static definition](../extend/extend-apiml/onboard-static-definition.md). |
| The Identity Federation plug-in for Zowe CLI (`@zowe/id-federation-for-zowe-cli`) is no longer delivered. | Create the distributed identity mapping filters with the commands of your ESM. For the commands, see [ESM configuration prerequisites](../extend/extend-apiml/api-mediation-oidc-authentication.md#esm-configuration-prerequisites). |
| API ML is delivered as one component package that contains `apiml.jar`. The `apiml-common-lib` component, the sample extension (`apiml-sample-extension`), and `apiml-lite.jar` are no longer delivered, and the `CMMN_LB` variable is no longer used. The `jvm.security.override.properties` file is in the `bin` directory of the `apiml` component. | If you build an API ML extension, build and deliver your own extension package. If your scripts or configuration refer to `apiml-common-lib`, `apiml-lite.jar`, or `CMMN_LB`, update them to use the `apiml` component. |
| The following messages are no longer issued: ZWEAO104, ZWECS134, ZWECS136, ZWECS151, ZWECS152, ZWECS154, ZWECS155, ZWECS701. | If your automation or monitoring reacts to these messages, remove those rules. |
| Only the `apiml` container image is published. The container images of the individual API ML services are no longer published. | If you run API ML in containers, use the `apiml` image. |

## Zowe CLI

## Zowe Explorer for Visual Studio Code

## Zowe Explorer plug-in for IntelliJ IDEA
