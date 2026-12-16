# Configuring health check, information, and version endpoint protection

:::info Role: system programmer
::: 

As a system programmer, you can configure the security settings for the API Gateway's operational endpoints. By default, the API ML endpoints require authentication to prevent unauthorized access to sensitive operational metadata. This behavior applies to both single-service and microservices deployment modes. The single-service deployment is the preferred deployment method, and this topic focuses on it. In the single-service deployment, the API Gateway property is the primary setting. The topic identifies where the microservice deployment differs.

Review this topic to identify which endpoints are protected, determine default authentication settings, update your monitoring requests with supported credentials, and optionally opt into unauthenticated access if your environment requires it.

## Migration Guidance and Upgrade Warning

:::caution Upgrade Warning  

Because the default value of the protection setting remains `true`, the endpoints for application health,  info, and version actively enforce authentication. 

Monitoring systems, availability probes, readiness checks, automated scripts, and diagnostic tools that call these endpoints without credentials will begin receiving HTTP `401 Unauthorized` responses after upgrading. Administrators must either update clients to authenticate (recommended) or explicitly disable protection where unauthenticated access is required.
:::

## Endpoint Matrix

Beginning with Zowe v3.6, the API Gateway configuration has been expanded to govern multiple endpoints under a single property, which differs from other components whose settings remained unchanged. 

Before Zowe v3.6, `/application/info` and `/application/version` remained unauthenticated even when `apiml.health.protected` was `true`. In v3.6, these two endpoints, `/gateway/version`, and `/gateway/api/v1/version` are covered by the property.

**Single-service deployment (preferred):** the `components.gateway.apiml.health.protected` property is the only setting that you need. It governs the API Gateway endpoints in the first row of the following matrix.

**Microservice deployment:** each component reads its own `apiml.health.protected` property. To change the behavior for all components, set the property for every component in the matrix.

The following matrix details which endpoints are governed by the `apiml.health.protected` property for each component:

| Component | Governed Endpoints | Property |
| :--- | :--- | :--- |
| **API Gateway** | `/application/health`<br />`/application/info`<br />`/application/version`<br />`/gateway/version`<br />`/gateway/api/v1/version` | `components.gateway.apiml.health.protected` |
| **Discovery Service** (microservice deployment) | `/application/health` | `components.discovery.apiml.health.protected` |
| **API Catalog** (microservice deployment) | `/apicatalog/application/health` | `components.api-catalog.apiml.health.protected` |
| **ZAAS** (microservice deployment) | `/application/health` | `components.zaas.apiml.health.protected` |
| **Caching Service** (microservice deployment) | `/cachingservice/application/health` | `components.caching-service.apiml.health.protected` |

:::note
In the single-service deployment, the API Catalog health endpoint that is reached through the Gateway (`/apicatalog/api/v1/application/health`) always requires authentication. The `apiml.health.protected` property does not change this behavior. To test the effect of the property, use the Gateway endpoints in the first row of the matrix.
:::

## Authentication and Access Control

When protection is enabled, unauthenticated requests to the listed endpoints return an HTTP `401`. Authenticated read (`GET`) requests to these endpoints are allowed. 

Accessing these informational endpoints does **not** require access to the `APIML.DEBUG` profile in the `ZOWE` class. Starting in Zowe v3.6, that profile is required only for requests that change the running configuration through the actuator endpoints `/application/loggers` and `/application/gateway`. Those requests need `CONTROL` access. Reading these actuator endpoints with a `GET` request requires authentication only.

You can authenticate monitoring and diagnostic requests using the following supported methods:

* **Basic Authentication:**  
Provide a valid z/OS username and password (for example, using the `--user` flag in `curl` or a standard `Authorization: Basic <base64>` header).
* **API ML JWT:**  
Send a valid JSON Web Token in the `Authorization` header using the `Bearer <token>` format.

:::note
While the `apimlAuthenticationToken` cookie is supported for active browser sessions, we do not recommend relying on browser cookies for external monitoring automation or script-based health checks. For these use cases, we recommend generating and using a Personal Access Token (PAT) sent as a Bearer token in the Authorization header. For more information, see [Authenticating with a Personal Access Token](../api-mediation/authenticating-with-personal-access-token.md).
:::

## Configuration 

Use the following procedures to set the value of the health check and informational endpoints in your `zowe.yaml` file. In the preferred single-service deployment, the correct property hierarchy is `components.gateway.apiml.health.protected`. In the microservice deployment, use the property for each component in the [Endpoint Matrix](#endpoint-matrix).

### Keep operational endpoints protected (Default)

The default value of this parameter is `true`, which is the recommended setting for production environments to ensure operational metadata is not exposed.

**zowe.yaml:**
```yaml
components:
  gateway:
    apiml:
      health:
        protected: true
```

### Explicitly allow unauthenticated access

Setting this property to `false` permits unauthenticated access to **all five** listed API Gateway endpoints, not only `/application/health`.

**zowe.yaml:**
```yaml
components:
  gateway:
    apiml:
      health:
        protected: false
```

:::caution Security Restriction

Setting `components.gateway.apiml.health.protected: false` exposes API Gateway health, information, and version endpoints without authentication. This setting can reveal operational status, build identifiers, commit information, or other deployment metadata. Use the default protected setting in production unless unauthenticated monitoring is required and access is restricted through another trusted control.
:::
 

## Verification Examples

You can use the following commands to verify the expected HTTP status with and without authentication. 

:::note
The following specific commands are not intended for direct use in pipelines.
:::

**Verify that an unauthenticated request is rejected:**
*Expected status: 401*
```bash
curl --silent --insecure \
  --output /dev/null \
  --write-out '%{http_code}\n' \
  https://<gateway-host>:<gateway-port>/application/info
```

**Access the endpoint with Basic authentication:**
```bash
curl --silent --insecure \
  --user '<user>:<password>' \
  https://<gateway-host>:<gateway-port>/application/info
```

**Verify all version endpoint aliases:**
*Expected status for each authenticated request: 200*
```bash
for endpoint in \
  /application/version \
  /gateway/version \
  /gateway/api/v1/version
do
  curl --silent --insecure \
    --user '<user>:<password>' \
    --output /dev/null \
    --write-out "${endpoint}: %{http_code}\n" \
    "https://<gateway-host>:<gateway-port>${endpoint}"
done
```

## Related topics

* [Configuring API ML observability](./observability/configuring-apiml-observability.md)
* [Configuring SAF resource checking](./configuration-saf-resource-checking.md)
* [Authenticating with a Personal Access Token](./authenticating-with-personal-access-token.md)
