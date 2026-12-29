# Troubleshooting Zowe API Mediation Layer

As an API Mediation Layer user, you may encounter problems with how API ML functions. This article presents known API ML issues and their solutions.

:::note
To troubleshoot errors or warnings that can occur when configuring certificates, see the article [Troubleshooting certificate configuration](./troubleshoot-zos-certificate.md).
:::
  
## Install API ML with Certificate Setup

:::caution Important:
For production environments, certificates are required. Ensure that certificates for each of the following services are issued by the Certificate Authority (CA) and that all keyrings contain the public part of the certificate for the relevant CA:

* z/OSMF
* Zowe
* The service that is onboarded to Zowe

:::

## Enable API ML Debug Mode

Use debug mode to activate the following functions:

* Display additional debug messages for API ML
* Enable changing log level for individual code components

When on z/OS, API ML log messages are written to the STC job log.

:::caution Important:
We highly recommend that you enable debug mode only when you want to troubleshoot issues.
Disable debug mode when you are not troubleshooting. Running in debug mode while operating API ML can adversely affect
its performance and create large log files that consume a large volume of disk space.
:::

**Follow these steps:**

1. Open the file `zowe.yaml`.

2. Set `components.apiml.debug` to `true`. This single setting enables debug mode for all API ML core services, which run in the `apiml` component.

   **Example yaml to enable debug mode:**

   ```yaml
   components:
     apiml:
       debug: true
   ```

   By default, debug mode is disabled, and `components.apiml.debug` is set to `false`.

3. Restart Zowe&trade;.

   You enabled debug mode for the API ML core services (API Gateway, Discovery Service, ZAAS, API Catalog, and Caching Service).

4. (Optional) Reproduce a bug that causes issues and review debug messages. If you are unable to resolve the issue, create an issue [here](https://github.com/zowe/api-layer/issues/).

## Change the Log Level of Individual Code Components

You can change the log level of a particular code component of the API ML internal service at run time.

1. Activate the `/application/loggers` endpoint by enabling debug mode as described in the section [Enable API ML debug mode](#enable-api-ml-debug-mode). Consider the following conditions:

   :::note Known limitation
   The `debug-control` Spring profile exists in the application. However, the `zowe.yaml` schema patterns for the profile value currently reject the hyphen. Setting `components.apiml.spring.profiles.active` to `"debug-control"` therefore fails schema validation. As a result, you cannot set `debug-control` through `zowe.yaml` today. Do not use the `debug-control` configuration in the following list until the schema is fixed. The schema fix is tracked in [api-layer issue #5136](https://github.com/zowe/api-layer/issues/5136).
   :::

   * **To list loggers (read-only access):** set `components.apiml.debug` to `true`. The `debug` profile exposes the `/application/loggers` endpoint as read-only.
   * **To change log levels at run time:** set or append the property `components.apiml.spring.profiles.active` to `"debug-control"`.

     The `debug-control` profile includes the `debug` profile and allows write (**POST**) requests on the `loggers` endpoint. These requests still require authentication and `CONTROL` access to `APIML.DEBUG`. See the preceding known limitation.

   :::note Authentication and authorization
   The `/application/loggers` endpoint requires an authenticated user. Changing a log level with a **POST** request additionally requires `CONTROL` access to the `APIML.DEBUG` resource in the `ZOWE` SAF class.
   :::

2. List the available loggers by issuing the **GET** request for the API ML URL:

    ```
    GET scheme://hostname:port/application/loggers
    ```

    * **scheme**  
    Specifies the API ML scheme (http or https)

    * **hostname**  
    Specifies the API ML hostname

    * **port**  
    Specifies the TCP port where API ML listens. The port is defined by the configuration parameter `components.apiml.port` (default `7554`).

    All API ML core services run in one process, so the `/application/loggers` endpoint on this port lists and changes the loggers of all of them. You do not call the internal Discovery Service port (`components.apiml.apiml.internal.discovery.port`, default `7553`) for this purpose.

    **Actuator base paths**

    | Endpoint | Base path |
    | :--- | :--- |
    | API ML | `/application` |
    | API Catalog | `/apicatalog/api/v1/application` |

    :::tip

    One way to issue REST calls is to use the http command in the free HTTPie tool: `https://httpie.org/`.

    **Example:**

    The endpoint requires authentication. The following examples use Basic authentication. The tool prompts for the password.

    ```bash
    # HTTPie (requires: pip install httpie)
    http -a <user> GET https://<gateway-hostname>:<gateway-port>/application/loggers

    # curl (use --cacert <ca-file> to verify the server certificate; -k disables verification and is suitable for testing only)
    curl --cacert <ca-file> -u <user> https://<gateway-hostname>:<gateway-port>/application/loggers | jq .
    ```

    **Output:**

    ```json
    {"levels":["OFF","ERROR","WARN","INFO","DEBUG","TRACE"],
     "loggers":{
       "ROOT":{"configuredLevel":"INFO","effectiveLevel":"INFO"},
       "com":{"configuredLevel":null,"effectiveLevel":"INFO"},
       "com.ca":{"configuredLevel":null,"effectiveLevel":"INFO"},
       ...
     }
    }
    ```

    Filter logger output with `grep` to narrow down specific packages, for example:

    ```bash
    http -a <user> GET https://<gateway-hostname>:<gateway-port>/application/loggers | grep -i "zowe"
    ```

    :::

3. Alternatively, extract the configuration of a specific logger using the extended **GET** request:

    ```
    GET scheme://hostname:port/application/loggers/{name}
    ```

    * **\{name\}**

         Specifies the logger name

4. Change the log level of the given component of the API ML internal service. Use the **POST** request for the given service URL:

    ```
    POST scheme://hostname:port/application/loggers/{name}
    ```

    The **POST** request requires a new log level parameter value that is provided in the request body:

    ```
    {

    "configuredLevel": "level"

    }
    ```

    * **level**

        Specifies the new log level: **OFF**, **ERROR**, **WARN**, **INFO**, **DEBUG**, **TRACE**

    **Example:**

    ```bash
    # HTTPie (requires: pip install httpie)
    http -a <user> POST https://hostname:port/application/loggers/org.zowe.apiml.enable.model configuredLevel=WARN

    # curl (use --cacert <ca-file> to verify the server certificate; -k disables verification and is suitable for testing only)
    curl --cacert <ca-file> -u <user> -X POST https://hostname:port/application/loggers/org.zowe.apiml.enable.model \
      -H "Content-Type: application/json" \
      -d '{"configuredLevel": "WARN"}'
    ```

    **HTTPie vs curl comparison:**

    | Tool | Installation | Command syntax | Use case |
    | ------ | ------------- | ---------------- | ---------- |
    | HTTPie | `pip install httpie` | `http POST <url> key=value` | Human-friendly, auto-formatted output |
    | curl | Pre-installed on most systems | `curl -X POST <url> -H ... -d '...'` | Universal, scriptable, no extra dependencies |

    **Hierarchical logging:**

    Loggers in API ML follow a hierarchical naming convention. Setting the log level on a parent logger (for example, `org.zowe.apiml`) affects all child loggers (`org.zowe.apiml.gateway`, `org.zowe.apiml.security`, etc.) unless a child has an explicitly configured level.

    **Common loggers:**

    | Logger | Description |
    | -------- | ------------- |
    | `org.zowe.apiml` | All API ML core services (Gateway, Discovery Service, ZAAS, API Catalog, Caching Service) |
    | `org.zowe.apiml.gateway` | Gateway-specific components |
    | `org.zowe.apiml.security` | Security and authentication components |
    | `com.netflix.eureka` | Eureka service discovery and registration |
    | `org.springframework` | Spring framework internals |
    | `org.apache.http` | HTTP client and wire-level requests |
    | `reactor.netty` | Reactive Netty I/O operations |

    :::warning Runtime-only persistence
    Log level changes made via the `/application/loggers` endpoint apply only for the current session. They are **not** persisted across restarts. To make permanent changes, define exact package levels in your `zowe.yaml` using the `components.apiml.logging.loggerLevels` property. The property is an array of `<logger>=<level>` entries:

    ```yaml
    components:
      apiml:
        logging:
          loggerLevels:
            - org.zowe.apiml=DEBUG
            - org.apache.http=TRACE
    ```

    The `zwe` command converts the array into the comma-separated environment variable `ZWE_configs_logging_loggerLevels`, which the start script reads. Do not write the comma-separated string in `zowe.yaml`, because it fails schema validation. For more information, see [Customizing Zowe API Mediation Layer logging](../user-guide/api-mediation/configuration-logging.md).

    For full control over the logging configuration, you can point to a custom logback configuration file with the `components.apiml.logging.config` parameter in your `zowe.yaml`.
    :::

## Gather atypical debug information

Use the following configuration to set either verbose internal logging for key system packages, or enable detailed SSL/TLS tracing to analyze encrypted traffic layers.

* **debug**  
This boolean property activates the Spring `debug` profile for API ML and enables the `/application/loggers` endpoint at runtime. Enabling this property sets verbose `DEBUG` or `TRACE` log levels for key packages, including `org.zowe.apiml`, `org.springframework`, `org.apache.http`, and `reactor.netty`.

Set `debug` to `true` under `apiml` in `zowe.yaml`:

```yaml
components:
  apiml:
    debug: true
```

For more information, see [Spring Boot Profiles](https://docs.spring.io/spring-boot/reference/features/profiles.html) in the Spring documentation.

:::note

When `debug: true` is set, API ML also writes its log to a file in the directory that is set by `zowe.logDirectory`. If you do not see the debug output immediately in the STC job log on z/OS or in the container logs, check this log file for the detailed debug messages.
:::

:::info Targeted Debugging

Because the `debug: true` toggle generates a large volume of log output that can overwhelm your spool or create excessively large files, it is recommended to use granular debugging options. You can route debug logs exclusively to a file to keep your spool clean, and target specific features instead of the entire application.

To target specific features (like `gateway`, `authentication`, or `discovery`), keep `components.apiml.debug` set to `false`, and enable the specific feature under `components.apiml.logging.debug.<feature>` in your `zowe.yaml`.

For detailed instructions on managing log output destinations (such as separating debug messages from standard spool output), and feature-level debugging, see [Customizing Zowe API Mediation Layer logging](../user-guide/api-mediation/configuration-logging.md).
:::

* **sslDebug**  
This property enables SSL/TLS debug logging and can assist with determining what is happening at the SSL layer. This property maps directly to the `-Djavax.net.debug` Java system property.

Set `sslDebug` under `apiml` in `zowe.yaml`. The setting applies to all API ML core services. The following example enables full SSL debug logging:

```yaml
components:
  apiml:
    sslDebug: "ssl"
```

The value `ssl` turns on all SSL debugging. For finer-grained tracing, the property accepts the same sub-options as the standard `javax.net.debug` Java property, for example `ssl:record,handshake` or `all`.

For more information, see the article **_Debugging Utilities_** in the IBM documentation.

## Services that are not running appear to be running

Services that are not running appear to be running. The following message is displayed in the Discovery Service:

   **EMERGENCY! EUREKA MAY BE INCORRECTLY CLAIMING INSTANCES ARE UP WHEN THEY'RE NOT. RENEWALS ARE LESSER THAN THRESHOLD AND HENCE THE INSTANCES ARE NOT BEING EXPIRED JUST TO BE SAFE.**

**Cause:**

This message is expected behavior of the Discovery Service. If a service is incorrectly terminated without properly unregistering from Eureka, the service initially enters _eviction status_ for a brief timeframe before the service is deregistered. Failure to properly terminate occurs when a service fails to respond to three consecutive heartbeat renewals. After the three heartbeat renewals are returned without a response, the Eureka Discovery Service keeps the service in _eviction status_ for one additional minute. If the service does not respond within this minute, the Eureka service unregisters this unresponsive service. When more than 15 percent of currently registered services are in _eviction status_, _self preservation mode_ is enabled. In _self preservation mode_, no services in eviction status are deregistered. As a result, these services continue to appear to be running even though they are not running.

**Solution:**

Use one of the following options to exit self preservation mode:

* **Restart the services that appear to be running**  
Relaunch the services that appear to be registered. After the message disappears, close each of the services one at a time. Allow for a three minute period between closing each service. The procedure for restarting services that are not part of Zowe is specific to the services and is documented in the service documentation.

* **Restart API ML**  
The Discovery Service runs inside the `apiml` component and cannot be stopped or started independently. Restart API ML to restart the Discovery Service. The new instance will not be in self preservation mode. In a few minutes, the running services re-register.

  :::note

  API ML can be stopped with the following command:  
  ```F <instance-job-name>,APPL=STOP(apiml)```

  API ML can be started again with the following command:  
  ```F <instance-job-name>,APPL=START(apiml)```

  **Example:**

  ```
  F ZWESLSTC,APPL=STOP(apiml)
  F ZWESLSTC,APPL=START(apiml)
  ```

  In the command, `apiml` is the component ID.

  :::

* **Adjust the threshold of services in eviction status**  
Change the frequency of the Discovery Service from entering self preservation mode by adjusting the threshold of services in eviction status.

    **Note:** The default threshold is .85. This results in the Discovery Service entering self preservation mode when 15 percent of currently registered services are in _eviction status_.

    **Example:**

    ```
    eureka.renewalPercentThreshold=0.3
    ```

    This threshold limit causes the Discovery Service to enter self preservation mode when less than 30 percent of services are not responding.

## Debug and Fix Common Problems with SSL/TLS Setup

Review tips described in the blog post [Troubleshooting SSL/TLS setup with Zowe Certificate Analyzer](https://medium.com/zowe/troubleshooting-ssl-tls-setup-with-zowe-certificate-analyser-31aeec9e1144) to find out how you can use the Zowe Certificate Analyzer to address the following common issues with SSL/TLS setup:

* How to verify if the API ML server certificate is trusted by your service
* How to get a CA certificate in the correct format
* How to perform a TLS handshake with debug logs
* How to debug remote services
* How to enable mutual authentication using a client certificate
* How to add a trusted certificate to a SAF Key ring

## SDSF Job search fails

Search for jobs using SDSF failed for prefix {} and owner {}: exc.sdsf_invocation_failed 8 (Issue does not impact ZD&T boxes)

**Solution:**

You must be authorized to use SDSF with REXX on your z/OS system. For authorization, activate the SDSF RACF class and add the following 3 profiles to your system:

* `GROUP.ISFSORIG`
* `GROUP.ISFSPROG.SDSF`
* `ISF.CONNECT.`

Users must belong to a group that has READ access to these profiles.

This is quite a complex area and you should ask your systems programmer for advice. On most systems, the GROUP.\* profiles are not required and it is sufficient to have the following ISF profile defined:

class profile SDSF ISF.CONNECT.\*\* (G)

## Corrupted data in the spool output of Zowe jobs with Java versions without APAR IJ57789

The console spool output from Zowe Java processes in `SYSPRINT` of the Zowe jobs on z/OS shows garbled or unreadable characters when Zowe runs with Version 21.0.10.0 or older of the IBM Semeru Runtime Certified Edition for z/OS.

**Cause:**

Applications that write UTF-8 encoded bytes with `System.out.write()` or `System.err.write()` produce garbled terminal output on z/OS. This affects the console output of the Java-based Zowe components. IBM fixed this behavior in IBM Semeru Runtime Certified Edition for z/OS version 21.0.10.1 (APAR IJ57789). The fix adds character conversion to the output of `System.out` and `System.err`.

**Solution:**

Use Java 21 version 21.0.10.1 or later with Zowe 3.6.0 and later.

**Workaround:**

If you cannot update Java, set the console encoding for Zowe API Mediation Layer:

```yaml
zowe:
  environments:
    LOGGING_CHARSET_CONSOLE: IBM-1047
```

After you update `zowe.yaml`, restart Zowe.

Note this workaround applies during initialization of API ML. A few lines before initialization may still show corrupted using this workaround.

:::caution Important:
This workaround might stop working correctly after you update Java 21 to the latest release. The fix in version 21.0.10.1 changes how output is converted, and an explicitly set encoding can change the behavior of applications that write bytes encoded with a charset different from `System.out.charset()` or `System.err.charset()`. Remove the properties set above when you update Java.
:::
