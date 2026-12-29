# Configuring the Caching Service for high availability

## Why the Caching Service is needed for HA

In a high availability (HA) setup, multiple Zowe API Mediation Gateway instances run concurrently, either on the same LPAR or across different LPARs connected through sysplex distributor. These Gateway instances are stateless, meaning they do not retain session information locally. The client authentication state (such as JWT, Personal Access Tokens, and other session data) must be shared across all Gateway instances so that authentication performed on one Gateway is recognized by another after a failover.

The Caching Service provides this shared state layer. It centralizes session data so that any Gateway instance can verify and serve authenticated requests, regardless of which Gateway initially handled the login. Without the Caching Service, each Gateway instance would have its own isolated state, causing authentication failures when traffic is routed to a different Gateway instance.

The following table summarizes the differences between a standalone (single-instance) setup and a high availability (HA) setup:

| Scenario | Authentication | Failover behavior | Load balancing |
|---|---|---|---|
| **Standalone (single instance)** | Local state only — the single Gateway stores session data internally. The Caching Service is optional and not needed for authentication persistence. | No failover — if the Gateway becomes unavailable, all in-flight sessions are lost. | Not applicable — only one Gateway instance handles all traffic. |
| **High availability (HA)** | Centralized state — multiple Gateway instances share authentication state through the Caching Service. A session established on one Gateway works on all others. | Seamless failover — if one Gateway instance becomes unavailable, another instance can still serve authenticated requests using the shared state in the Caching Service. | Traffic is distributed across multiple Gateway instances via a sysplex distributor or a similar load balancer, improving throughput and resource utilization. |

Use Zowe in a high availability (HA) configuration where multiple instances of the Zowe launcher are started. These instances can be either on the same LPAR, or different LPARs connected through a sysplex distributor. If you are only running a single Zowe instance on a single LPAR, you do not need to configure the Caching Service for high availability.   

In an HA setup, the different Zowe API Mediation Gateway servers share the same northbound port (by default `7554`). Client traffic to this port is distributed between separate Gateways that, in turn, dispatch their work to different services. When any of the services individually become unavailable, the work can be routed to available services, thereby completing the initial northbound request.  

## Caching Service storage

Zowe uses the Caching Service to centralize the state data persistent in high availability (HA) mode. The Caching Service runs as part of the API ML `apiml` component and stores data in _Infinispan_. _Infinispan_ is part of the Zowe installation. No additional software or installation is required.

:::note
In Zowe V4, _Infinispan_ is the only storage method of the Caching Service. The `inMemory`, `VSAM`, and `redis` storage methods of the Zowe V3 multi-service deployment are removed. If your `zowe.yaml` sets `components.caching-service.storage.mode` to one of these values, set `components.apiml.apiml.storage.mode` to `infinispan` or remove the key. For the full list of changed keys, see [API ML configuration key mapping for Zowe V4](../whats-new/api-ml-v4-configuration-key-mapping.md).
:::

For more information about how the Caching Service can be used, see [Using the Caching Service](../user-guide/api-mediation/api-mediation-caching-service.md).

### Configuring Infinispan for high availability

  Avoid raw environment variable overrides, because the startup script `-D` arguments replace the environment variable values. For more information about these properties and their values, see [Infinispan configuration](../extend/extend-apiml/api-mediation-infinispan.md#infinispan-configuration).

  ``` yaml
  components:
    apiml:
      apiml:
        storage:
          mode: infinispan
          infinispan:
            initialHosts: localhost[7600]
            jgroups:
              port: 7600
              keyExchange:
                port: 7601
  ```

:::note
Infinispan introduced virtual threads on Java 21+. On z/OS, however, virtual threads cause JGroups cluster communication to stall, when running in High Availability (HA) mode, due to thread pinning. We recommend the enablement of this feature only on non-z/OS platforms. 
The virtual threads functionality is disabled by default. To enable this feature, set `components.apiml.apiml.storage.infinispan.useVirtualThreads` to `true` in your `zowe.yaml` configuration file.
:::
