# Configuring routing in a multi-tenant environment

In a multi-sysplex environment, the API ML in one domain may need to register with the Discovery Service of one or more API MLs in other domains. The API ML in the central domain gathers information about all installed API Gateways in isolated sysplex environments.

For example, the API Gateway in Domain API ML 2 registers with the Discovery Service of Domain API ML 1. After registration, data from the Discovery Service in Domain API ML 1 can be used by the Gateway in Domain API ML 2 for routing to individual API Gateways.

Follow these steps to register with additional Discovery Services:

1. Open the `zowe.yaml` configuration file.
2. Add the property `components.apiml.apiml.service.additionalRegistration` and set the value to a list of the Discovery Service URLs of the additional API MLs.

   **Example:**
   ```yaml
   components.apiml.apiml.service.additionalRegistration:
     # APIML on System 1
     - discoveryServiceUrls: https://sys1:7553/eureka/
     # APIML on System 2
     - discoveryServiceUrls: https://sys2:7553/eureka/
     # APIML on System 3
     - discoveryServiceUrls: https://sys3:7553/eureka/
   ```

   The port in each URL is the internal Discovery Service port of the target API ML, set by `components.apiml.apiml.internal.discovery.port` (default `7553`).

   :::note
     Ensure that each API ML instance is defined in a separated record. Do not combine multiple API ML instances in a
     single record. In the case of a high availability setup, the value `discoveryServiceUrls` may contain multiple URLs.
     We highly recommend to provide all available Discovery URLs in the value `discoveryServiceUrls`.

     Always provide the direct address to the system. Do not use the DVIPA address. Using this address could lead to unexpected behaviour.
   :::
3. Add property `components.apiml.apimlId` and set the value to a unique string to identify gateway for routing.

   **Example:**
   ```yaml
   components.apiml.apimlId: apiml1
   ```
   
4. Restart Zowe.

You completed the procedure to register with additional Discovery Services.