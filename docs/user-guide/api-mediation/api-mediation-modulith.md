# API Mediation Layer single-service deployment

In Zowe V4, API Mediation Layer (API ML) runs as a single service, the `apiml` component. The API Gateway, Discovery Service, ZAAS, API Catalog, and Caching Service run together in one Java process in one z/OS address space. This architecture is also referred to as the "[modulith](https://medium.com/zowe/from-microservices-to-modulith-how-zowe-api-ml-evolved-for-simplicity-and-performance-aaf3a8c501a7)" architecture.

:::info Required roles: System Programmer, Network Administrator
:::

The single-service deployment brings the following benefits:

* **Performance**  
Faster startup times, reduced CPU and memory consumption
* **Operational efficiency**  
Simplified deployment, a single JVM process, decreased network traffic
* **Unified configuration**  
All API ML parameters are in the `components.apiml` section of `zowe.yaml`
* **Simplified debugging**  
No communication between separate API ML services to trace

:::note
The multi-service deployment of Zowe V3, in which each API ML service ran in its own address space, is not available in Zowe V4. If you upgrade from a Zowe V3 multi-service deployment, see [Upgrading to single-service API ML deployment](../../upgrade/upgrade-to-single-service-apiml-deployment.md) and [API ML configuration key mapping for Zowe V4](../../whats-new/api-ml-v4-configuration-key-mapping.md).
:::

## Architecture

Review the following architecture of the API ML single-service deployment.

![Zowe API ML Single-service Architecture Diagram](../../getting-started/diagrams/zowe-architecture-apiml-single-service.png)

## System requirements

API ML requires a **minimum of 1024 MB (1 GB)** of Java heap memory. Ensure that your z/OS address space has sufficient memory available. For details about configuring the heap size, see [Customizing Java Heap Sizes](./configuration-customizing-java-heap-sizes.md).

## Address space and jobname

:::note
This article assumes the default address space prefix `ZWE1`. Update this prefix according to the `zowe.job.prefix` parameter from your `zowe.yaml` file.
:::

All API ML services run under the jobname suffix `AG`, by default `ZWE1AG`. The embedded services cannot be stopped or started independently. To restart any of them, stop and start the API ML address space.

## Ports

The API ML address space uses the following ports:

| Default port | `zowe.yaml` key | Purpose |
|---|---|---|
| 7554 | `components.apiml.port` | API Gateway port. Clients and services connect to this port. |
| 7553 | `components.apiml.apiml.internal.discovery.port` | Discovery Service listener. Onboarded services register to API ML through this port, and API ML instances in high availability synchronize service registrations through it. |
| 7600 | `components.apiml.apiml.storage.infinispan.jgroups.port` | Infinispan cluster communication of the Caching Service. |
| 7601 | `components.apiml.apiml.storage.infinispan.jgroups.keyExchange.port` | Infinispan key exchange of the Caching Service. |

The Discovery Service listener binds to `0.0.0.0` by default. This binding does not make the port reachable only internally. Restrict access to the port with your network configuration if necessary.

For the complete list of Zowe ports, see [Addressing network requirements](../address-network-requirements.md).

## Logs

Messages from all API ML services, including the Discovery Service, API Catalog, and Caching Service, appear under the jobname `ZWE1AG`.

**Example:**

```plaintext
2025-07-29 08:13:44.560 <ZWE1AG:main:17171209> [35mZWESVUSR[0;39m [36mINFO [0;39m ((o.z.a.p.s.ServiceStartupEventHandler)) ZWEAM000I API Catalog Service started in 71.757 seconds
```

For logging options, see [Customizing Zowe API Mediation Layer logging](./configuration-logging.md).

## AT-TLS

If your installation uses AT-TLS, the rules for API ML apply to the jobname `ZWE1AG` and to the ports in the preceding table. For the rules, see [Enabling AT-TLS](../configuring-at-tls-for-zowe-server.md).

In High Availability scenarios, API ML instances on different LPARs still communicate over TCP through the internal Discovery Service port and the Infinispan ports.

## Enabling API Mediation Layer

API ML runs when the `apiml` component is enabled in `zowe.yaml`:

```yaml
components:
  apiml:
    enabled: true
```

To enable debug logging, set one of the following parameters:
* `components.apiml.logging.level: debug` (recommended)
* `components.apiml.debug: true`
