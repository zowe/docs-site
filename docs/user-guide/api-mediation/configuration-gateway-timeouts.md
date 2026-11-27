# Customizing Gateway timeouts

:::info Role: system programmer
:::

Use the following procedure to change the global timeout value for an API Mediation Layer instance.

1. Open the file `zowe.yaml`.
2. Configure the following properties:

  * **components.gateway.apiml.connection.timeout**  
  Specifies the value in milliseconds which corresponds to the period in which API ML should establish a single, non-managed connection with the service. If omitted, the default value of 6000 specified in the API ML Gateway service configuration is used.
  * **components.gateway.apiml.connection.idleConnectionTimeoutSeconds**
  Default value of 5 seconds.
  * **components.gateway.apiml.connection.timeToLive**
  Default value of 10000.  
  :::note
  Per-service `connectTimeout` in registration metadata only applies to the specified service.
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