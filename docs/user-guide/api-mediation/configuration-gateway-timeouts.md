# Customizing Gateway timeouts

:::info Role: system programmer
:::

Use the following procedure to change the global timeout value for an API Mediation Layer instance.

1. Open the file `zowe.yaml`.
2. Configure the following properties:

  * **components.gateway.apiml.connection.timeout**  
  Specifies the global timeout in milliseconds for connections from the API Gateway to services. The default is 60000.
  * **components.gateway.apiml.connection.idleConnectionTimeoutSeconds**  
  Default value of 5 seconds.
  * **components.gateway.apiml.connection.timeToLive**  
  Default value of 10000.  

:::note
Per-service `apiml.connectTimeout` in registration metadata only applies to the specified service. In single-service deployments set the same keys under `components.apiml.apiml.connection.*`. `components.gateway.apiml.connection.*` takes precedence if both are set.
:::

**Example:**

```yaml
components:
  gateway:
    apiml:
      connection:
        timeout: 30000
          idleConnectionTimeoutSeconds: 5
            timeToLive: 10000
```

3. Restart Zowe.

You completed customization of Gateway timeouts.