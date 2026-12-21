# Customizing Zowe API Mediation Layer logging

Zowe API Mediation Layer uses logback for its logging. 

:::info Required Roles: system administrator, system programmer
:::


## Configuring logging level

You can manage the volume of API ML logs written to various destinations, such as the **standard output streams** (`stdout`, typically viewed in the JES spool on a mainframe), versus **dedicated log files** on the local file system. You can configure the logging level for both a **single-service deployment** (the preferred deployment method) and a distributed **microservice deployment**. In the microservice deployment, setting `debug: true` on a component also writes that component's log to a file. The independent `toFile` options, feature-level debugging, and per-logger levels described in [Granular Troubleshooting Options](#granular-troubleshooting-options) are available only in the single-service deployment. Adjust the logging level property by configuring the attribute corresponding to your deployment mode within your `zowe.yaml` file.


### Configuration Examples

**For Single-Service Deployment Mode:**
Update your `zowe.yaml` file under the global `apiml` component block:

```yaml
# zowe.yaml
components:  
  apiml:    
    logging:      
      level: quiet   # Options: quiet | info (default) | debug
```

**For Microservice Deployment Mode:**
Configure the property under the specific microservice component block (for example, the API Gateway):

```yaml
# zowe.yaml
components:  
  gateway:    
    logging:      
      level: quiet   # Options: quiet | info (default) | debug
```

:::note
This property is similarly supported under `components.discovery`, `components.api-catalog`, `components.caching-service`, and `components.zaas`.
:::

### Log Level Options

Configure the logging verbosity using the following levels:
* **info** (default)  
Represents the standard, baseline logging configuration. It preserves current operational behavior, writing all standard `INFO`, `WARN`, and `ERROR` messages to the log.
* **quiet**  
Suppresses standard `INFO`-level chatter to drastically minimize spool usage during normal production operations. This setting retains only selected critical informational messages (such as application startup, component status, and the configured authentication provider), alongside all warnings and errors.
* **debug**  
Provides full diagnostic output for troubleshooting. 

  :::note Backwards Compatibility  
  Legacy debug parameters remain fully functional for backwards compatibility and take absolute precedence over new `logging.level` settings. 

  The scope of these legacy overrides depends on your deployment mode:
  * **Single-Service Deployment:** The legacy parameter `components.apiml.debug: true` takes precedence and forces a resolution to `debug`, overriding `components.apiml.logging.level`.
  * **Microservice Deployment:** Individual service parameters such as `components.gateway.debug: true` take precedence and force a resolution to `debug` for that specific microservice, overriding settings like `components.gateway.logging.level`.
  :::

### Log Output Comparisons

The following examples demonstrate how the different logging levels affect the output and volume in your system logs.

**Log Output — `info` level (default)**  
This level captures standard application milestones alongside framework warnings. 

<details>
<summary>Click here to review an example of info log level. </summary>
<br />

**`info` level**

Notice the inclusion of verbose Tomcat and SpringDoc warning configurations:

```plaintext
2026-07-01 07:20:20.965 <ZWEAGW1:main:33885081> ZWESVUSR INFO  (o.z.a.z.s.c.CompoundAuthProvider) ZWEAM105I Using authentication provider: saf
2026-07-01 07:20:27.170 <ZWEAGW1:main:33885081> ZWESVUSR WARN  (o.a.t.u.n.j.JSSEUtil) Tomcat interprets the [ciphers] attribute [...]
2026-07-01 07:20:27.301 <ZWEAGW1:Thread-3:33885081> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Discovery Service started in 21.785 seconds
2026-07-01 07:20:27.319 <ZWEAGW1:main:33885081> ZWESVUSR WARN  (o.s.c.e.SpringDocAppInitializer) SpringDoc /v3/api-docs endpoint is enabled by default. [...]
2026-07-01 07:20:27.320 <ZWEAGW1:main:33885081> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Caching Service started in 21.805 seconds
2026-07-01 07:20:27.337 <ZWEAGW1:main:33885081> ZWESVUSR INFO  (o.z.a.GatewayHealthIndicator) ZWEAM001I API Mediation Layer started
```
</details>
<br />

**Log Output — `quiet` level (without errors)**  
When running normally under the quiet level, routine framework warnings and standard chatter are filtered out. Only critical startup and readiness milestones remain.

<details>
<summary>Click here to review an example of quiet log level without errors. </summary>
<br />

**`quiet` level (without errors)**

```plaintext
2026-07-01 07:30:09.697 <ZWEAGW1:main:33883157> ZWESVUSR INFO  (o.z.a.z.s.c.CompoundAuthProvider) ZWEAM105I Using authentication provider: saf
2026-07-01 07:30:15.951 <ZWEAGW1:Thread-3:33883157> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Discovery Service started in 20.496 seconds
2026-07-01 07:30:15.981 <ZWEAGW1:main:33883157> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Caching Service started in 20.527 seconds
2026-07-01 07:30:15.998 <ZWEAGW1:main:33883157> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I API Catalog Service started in 20.544 seconds
2026-07-01 07:30:15.998 <ZWEAGW1:main:33883157> ZWESVUSR INFO  (o.z.a.GatewayHealthIndicator) ZWEAM001I API Mediation Layer started
```
</details>
<br />

**Log Output — `quiet` level (with errors)**  
If an operational issue occurs while using the quiet level, the system dynamically allows relevant `WARN` and `ERROR` diagnostics through alongside the core startup sequence.

<details>
<summary>Click here to review an example of quiet log level with errors. </summary>
<br />

**`quiet` level (with errors)**

```plaintext
2026-07-01 07:34:20.524 <ZWEAGW1:main:33884222> ZWESVUSR INFO  (o.z.a.z.s.c.CompoundAuthProvider) ZWEAM105I Using authentication provider: saf
2026-07-01 07:34:26.562 <ZWEAGW1:Thread-3:33884222> ZWESVUSR WARN  (o.z.a.d.s.ServiceDefinitionProcessor) ZWEAD702W Unable to process static API definition data: [...]
2026-07-01 07:34:26.563 <ZWEAGW1:Thread-3:33884222> ZWESVUSR ERROR (o.z.a.d.s.StaticServicesRegistrationService) Loading static definition failed: [...]
2026-07-01 07:34:26.563 <ZWEAGW1:Thread-3:33884222> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Discovery Service started in 19.236 seconds
2026-07-01 07:34:26.660 <ZWEAGW1:main:33884222> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Caching Service started in 19.333 seconds
2026-07-01 07:34:43.475 <ZWEAGW1:main:33884222> ZWESVUSR ERROR (o.z.a.c.s.i.ApimlSslKeyExchange) Cannot create server socket: java.net.BindException: EDC8115I Address already in use.
```
</details>


## Granular Troubleshooting Options

:::note
The options in this section apply to the **single-service deployment** (`components.apiml`). In the microservice deployment, setting `debug: true` on a component also writes that component's log to a file. The start scripts of the microservice deployment do not support the independent `toFile`, `debugOnly`, feature-level debug, and `loggerLevels` options; they support only `logging.level` and `debug`.
:::

If a full debug level generates an unmanageable number of log messages, you can utilize the following granular options to restrict output. These options allow you to isolate debug data to a specific file or a specific feature without overwhelming your standard output stream.

### Routing Logs to a File

You can configure the system to send logs to a dedicated file, which is recommended when enabling debug features.

To enable logging to a file, add the following to your zowe.yaml or set the equivalent environment variable:

```YAML
components:
  apiml:
    logging:
      toFile: 
         enabled: true # Or use environment variable: ZWE_configs_logging_toFile_enabled=true
```

To keep your standard output stream clean during troubleshooting, you can force only the DEBUG and TRACE level messages to route to the log file:

```YAML
components:
  apiml:
    logging:
      toFile: 
         enabled: true
         debugOnly: true # Or use environment variable: ZWE_configs_logging_toFile_debugOnly=true
```

:::caution Important:
If `debugOnly` is set to `true`, but `enabled` is `false`, the `debugOnly` setting is ignored and the start script logs a message. Logging to a file is turned on automatically when `components.apiml.debug` is `true` or any feature-level debug option is enabled, so `debugOnly` takes effect in those cases even when `enabled` is `false`.
:::

### Feature-Level Debugging

To troubleshoot a specific microservice concept within the single-service deployment, you can target specific features instead of enabling a global debug. Ensure the global `components.apiml.debug` is set to `false`, and define your targeted feature under `components.apiml.logging.debug`:

```YAML
components:
  apiml:
    debug: false # The legacy global toggle must be false to use feature-level debugging
    logging:
      debug:
         gateway: false 
         authentication: true 
         discovery: true 
         caching: false 
         catalog: false 
      
```

Supported debug features are categorized as follows:
* **Core routing and registry:** `gateway`, `discovery`, `catalog`, and `caching`
* **Security operations:** `authentication`
* **HTTP traffic tracing:** `wiretap` (environment variable `ZWE_configs_logging_debug_wiretap`)

Enabling any of these feature-specific options automatically includes foundational debug logging for shared API ML features. This configuration ensures that essential system context (such as core framework and infrastructure logs) is captured alongside your targeted feature logs.

**Environment variable equivalents:**

* `ZWE_configs_logging_debug_gateway`
* `ZWE_configs_logging_debug_authentication`
* `ZWE_configs_logging_debug_discovery`
* `ZWE_configs_logging_debug_caching`
* `ZWE_configs_logging_debug_catalog`


The following configuration example demonstrates how to enable debug logs for specific features (`authentication`, `discovery`) while keeping the global debug `false`. To prevent these high-volume logs from overwhelming your standard output stream, they are routed exclusively to a file.

**Example:**

```yaml
components:
  apiml:
    debug: false 
    logging:
      level: quiet
      debug:
         gateway: false
         authentication: true
         discovery: true
         caching: false
         catalog: false
      toFile: 
         enabled: true
         debugOnly: true
```

### Setting log levels for individual loggers

To set the log level of individual classes or packages without enabling full debug, use the `loggerLevels` property in the single-service deployment. The start script reads the environment variable `ZWE_configs_logging_loggerLevels`, a comma-separated list of `<logger>=<level>` entries. Each valid entry is passed to the service as the Java system property `-Dlogging.level.<logger>=<level>`. The script ignores entries that do not match the `<logger>=<level>` format and prints a message.

**Example:**

```bash
ZWE_configs_logging_loggerLevels="org.zowe.apiml=DEBUG,org.apache.http=TRACE"
```

In `zowe.yaml`, configure this value as the array `components.apiml.logging.loggerLevels`:

```yaml
components:
  apiml:
    logging:
      loggerLevels:
        - org.zowe.apiml=DEBUG
        - org.apache.http=TRACE
```

The `zwe` command converts the array into the comma-separated environment variable. Do not write the comma-separated string in `zowe.yaml`, as the string fails schema validation.

### Configuring granular logging with environment variables

If you are running API Mediation Layer in a containerized environment (such as Docker or Kubernetes) or executing scripts directly, you can pass these granular configurations as environment variables rather than modifying the `zowe.yaml` file.

This example replicates the file routing and feature debugging presented in the previous YAML examples. The example also sets class-level log levels by using the `loggerLevels` property, which the previous YAML examples do not show.

**Example with environment variable configuration:**

```bash
ZWE_configs_logging_toFile_enabled=true
ZWE_configs_logging_toFile_debugOnly=true
ZWE_configs_logging_debug_authentication=true
ZWE_configs_logging_loggerLevels="org.zowe.apiml.zaas.security.service.AuthenticationService=DEBUG,org.zowe.apiml.zaas.security.service.JwtSecurity=DEBUG,org.zowe.apiml.zaas.security.service.token.ApimlAccessTokenProvider=DEBUG"
```

## Advanced XML Customization

To change the default logback configuration file, set `components.<component>.logging.config` with a path to your `logback.xml`.

* **component**  
  Specifies one of the following services:
    - `gateway`
    - `discovery`
    - `api-catalog`
    - `caching-service`
    - `zaas`

**Example with Gateway Service:**

```yaml
components:
  gateway:
    logging:
      config: /path/to/logback.xml
```

## Default logging configuration file

The following `logback-spring.xml` is the logging configuration file that API Mediation Layer components use by default. The example is taken from the `v3.x.x` branch of the api-layer repository. Compare it with your installed version before you rely on specific details.

<details>
<summary>Click here for the full logback-spring.xml.</summary>

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
    <property resource="application.yml"/>
    <property name="MAX_INDEX" value="${rollingPolicy.maxIndex:-12}"/>
    <property name="MIN_INDEX" value="${rollingPolicy.minIndex:-1}"/>
    <property name="MAX_FILE_SIZE" value="${rollingPolicy.file.maxSize:-50MB}"/>
    <property name="STORAGE_LOCATION" value="${apiml.logs.location}"/>

    <springProperty scope="context"
                    name="LOG_TO_FILE"
                    source="apiml.logging.toFile.enabled"
                    defaultValue="false"/>

    <springProperty scope="context"
                    name="DEBUG_ONLY_TO_FILE"
                    source="apiml.logging.toFile.debugOnly"
                    defaultValue="false"/>

    <springProperty scope="context"
                    name="APIML_LOG_PATTERN"
                    source="logging.pattern"
                    defaultValue="%d{yyyy-MM-dd HH:mm:ss.SSS,UTC} &lt;${logbackService:-${logbackServiceName}}:%thread:${PID:- }&gt; %X{userid:-} %-5level \(%logger{15}\) %msg%n"/>

    <turboFilter class="org.zowe.apiml.product.logging.InfinispanLogsFilter"/>
    <turboFilter class="org.zowe.apiml.product.logging.UseridFilter"/>

    <!-- This filter needs to run before log hiders, otherwise OTEL won't get any logs. -->
    <turboFilter class="org.zowe.apiml.product.logging.OpenTelemetryLogsFilter"/>

    <springProfile name="!debug &amp; !diag &amp; !dev">
        <turboFilter class="org.zowe.apiml.product.logging.ApimlDebugGateFilter"/>
        <turboFilter class="org.zowe.apiml.product.logging.ApimlDependencyLogHider"/>
        <turboFilter class="org.zowe.apiml.product.logging.LogLevelInfoFilter"/>
        <turboFilter class="org.zowe.apiml.product.logging.ApimlDuplicateMessagesFilter">
            <AllowedRepetitions>0</AllowedRepetitions>
            <cacheSize>3000</cacheSize>
        </turboFilter>
    </springProfile>

    <conversionRule conversionWord="clr" class="org.springframework.boot.logging.logback.ColorConverter"/>

    <condition class="ch.qos.logback.core.boolex.PropertyEqualityCondition">
        <key>DEBUG_ONLY_TO_FILE</key>
        <value>true</value>
    </condition>
    <if>
        <then>
            <!-- Debug (and lower) level messages are written to the log file only, stdout is limited to INFO and above -->
            <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
                <filter class="ch.qos.logback.classic.filter.ThresholdFilter">
                    <level>INFO</level>
                </filter>
                <encoder class="ch.qos.logback.core.encoder.LayoutWrappingEncoder">
                    <charset>${CONSOLE_LOG_CHARSET:-${logging.charset.console:-${file.encoding:-UTF-8}}}</charset>
                    <layout class="org.zowe.apiml.product.logging.MaskingLogPatternLayout">
                        <pattern>${APIML_LOG_PATTERN}</pattern>
                    </layout>
                </encoder>
            </appender>
        </then>
        <else>
            <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
                <encoder class="ch.qos.logback.core.encoder.LayoutWrappingEncoder">
                    <charset>${CONSOLE_LOG_CHARSET:-${logging.charset.console:-${file.encoding:-UTF-8}}}</charset>
                    <layout class="org.zowe.apiml.product.logging.MaskingLogPatternLayout">
                        <pattern>${APIML_LOG_PATTERN}</pattern>
                    </layout>
                </encoder>
            </appender>
        </else>
    </if>

    <appender name="OpenTelemetry" class="io.opentelemetry.instrumentation.logback.appender.v1_0.OpenTelemetryAppender"/>

    <condition class="ch.qos.logback.core.boolex.PropertyEqualityCondition">
        <key>LOG_TO_FILE</key>
        <value>true</value>
    </condition>
    <if>
        <then>
            <appender name="FILE" class="org.zowe.apiml.product.logging.ApimlRollingFileAppender">
                <file>${STORAGE_LOCATION}/${logbackService:-${logbackServiceName}}.log</file>

                <rollingPolicy class="ch.qos.logback.core.rolling.FixedWindowRollingPolicy">
                    <fileNamePattern>${STORAGE_LOCATION}/${logbackService:-${logbackServiceName}}.%i.log</fileNamePattern>
                    <minIndex>${MIN_INDEX}</minIndex>
                    <maxIndex>${MAX_INDEX}</maxIndex>
                </rollingPolicy>

                <triggeringPolicy class="ch.qos.logback.core.rolling.SizeBasedTriggeringPolicy">
                    <maxFileSize>${MAX_FILE_SIZE}</maxFileSize>
                </triggeringPolicy>

                <encoder class="ch.qos.logback.core.encoder.LayoutWrappingEncoder">
                    <layout class="org.zowe.apiml.product.logging.MaskingLogPatternLayout">
                        <pattern>${APIML_LOG_PATTERN}</pattern>
                    </layout>
                </encoder>
            </appender>
        </then>
    </if>

    <condition class="ch.qos.logback.core.boolex.PropertyEqualityCondition">
        <key>LOG_TO_FILE</key>
        <value>true</value>
    </condition>
    <if>
        <then>
            <root level="ERROR">
                <appender-ref ref="STDOUT"/>
                <appender-ref ref="FILE"/>
            </root>
        </then>
        <else>
            <root level="ERROR">
                <appender-ref ref="STDOUT"/>
            </root>
        </else>
    </if>

    <logger name="org.zowe.apiml.opentelemetry" level="INFO" additivity="false">
        <appender-ref ref="OpenTelemetry" />
    </logger>
    <logger name="org.infinispan.persistence.sifs.FileProvider" level="DEBUG" />
</configuration>
```

</details>
<br />

:::note
For the current default logging configuration, see the [logback-spring.xml](https://github.com/zowe/api-layer/blob/v3.x.x/apiml-utility/src/main/resources/logback-spring.xml) file in the api-layer repository.
:::

The default configuration behaves as follows:

* **Log pattern:** The pattern is read from the Spring property `logging.pattern` and is available in the file as `APIML_LOG_PATTERN`. For details, see [Customizing the log pattern](#customizing-the-log-pattern).
* **File output:** The `FILE` appender is created only when `apiml.logging.toFile.enabled` is `true`. Otherwise, logs are written only to `STDOUT`.
* **Debug logs to file only:** When `apiml.logging.toFile.debugOnly` is `true`, `STDOUT` is limited to `INFO` and higher messages.
* **Profile-dependent filters:** The turbo filters `ApimlDebugGateFilter`, `ApimlDependencyLogHider`, `LogLevelInfoFilter`, and `ApimlDuplicateMessagesFilter` apply only when none of the Spring profiles `debug`, `diag`, and `dev` is active. The filters `InfinispanLogsFilter`, `UseridFilter`, and `OpenTelemetryLogsFilter` apply in all profiles.
* **Root level:** The root logger level is `ERROR`. The logging levels of the API ML packages are set by the Spring profile that corresponds to `logging.level` (`quiet`, `info`, or `debug`) in the `application.yml` of each service.

:::caution
If you replace the default file by setting `components.<component>.logging.config`, your file replaces all of the preceding behavior, including the profile-dependent filters, the `toFile` options, and the `logging.pattern` handling, unless you include them in your file.
:::

## Understanding appenders

The default `logback-spring.xml` configuration defines the following appenders:

- **STDOUT**  
A console appender that prints log messages to standard output. This appender is always active. It is useful for real-time monitoring and containerized deployments. When `apiml.logging.toFile.debugOnly` is `true`, this appender is limited to `INFO` and higher messages.

- **FILE**  
A rolling file appender that writes log messages to files. This appender is created only when `apiml.logging.toFile.enabled` is `true`. In the single-service deployment, the start script also enables it automatically when `components.apiml.debug` or a feature-level debug option is enabled. In the microservice deployment, setting `debug: true` on a component enables it for that component.

    The **FILE** appender writes to `<service>.log` in the directory specified by the `STORAGE_LOCATION` property, which is resolved from the `apiml.logs.location` system property. The start scripts set this property to the value of `zowe.logDirectory` in `zowe.yaml`. Files roll over by size (`50MB` by default) into `<service>.1.log` through `<service>.12.log` by default. You can change the limits with the `rollingPolicy.file.maxSize`, `rollingPolicy.minIndex`, and `rollingPolicy.maxIndex` properties.

- **OpenTelemetry**  
An appender that forwards messages from the `org.zowe.apiml.opentelemetry` logger to OpenTelemetry. For more information, see [Configuring API ML observability](./observability/configuring-apiml-observability.md).

### Root logger level

In the default configuration, the `<root level="ERROR">` element sets the base logging level to `ERROR`. The levels of the API ML packages are set separately by the Spring profile that corresponds to the `logging.level` property (`quiet`, `info`, or `debug`) in the `application.yml` file of each service. To adjust the level of individual packages, see [Setting log levels for individual loggers](#setting-log-levels-for-individual-loggers).

If you replace the default file with your own `logback.xml`, the root level in that file applies. The following snippet is a custom configuration example. It is not a shipped default:

```xml
<root level="DEBUG">
  <appender-ref ref="STDOUT"/>
  <appender-ref ref="FILE"/>
</root>
```

Setting the root level to `DEBUG` enables verbose logging for all packages, which is useful for troubleshooting but can generate large log volumes.


## Customizing the log pattern

The log pattern is read from the Spring property `logging.pattern`, which the default `logback-spring.xml` exposes as the variable `APIML_LOG_PATTERN`. If you do not set the property, the following default pattern is used:

```
%d{yyyy-MM-dd HH:mm:ss.SSS,UTC} <${logbackService:-${logbackServiceName}}:%thread:${PID:- }> %X{userid:-} %-5level \(%logger{15}\) %msg%n
```

`zowe.yaml` properties do not map directly to `logging.pattern`. You can set `logging.pattern` through the Spring environment with the `LOGGING_PATTERN` environment variable, which Spring maps to `logging.pattern`. To set the variable in `zowe.yaml`, add the variable to the `zowe.environments` section:

```yaml
zowe:
  environments:
    LOGGING_PATTERN: '%d{yyyy-MM-dd HH:mm:ss.SSS,UTC} %-5level %logger{15} %msg%n'
```

Enclose the pattern in single quotes, because a YAML value cannot start with `%` unless the value is quoted.

:::note
Variables in `zowe.environments` are set as plain environment variables for every Zowe component, not only API ML. Spring Boot reads `LOGGING_PATTERN` through its standard environment variable mapping, so the setting takes effect in each Spring Boot component. For another example, see [Establishing a fixed thread pool](../address-storage-requirements.md#establishing-a-fixed-thread-pool).
:::

If you provide your own `logback.xml` through `components.<component>.logging.config`, define the pattern in that file instead.

By default, API ML prints log messages, as in the following example.

**Example:**
```log
2026-07-01 07:20:27.337 <ZWEAGW1:main:33885081> ZWESVUSR INFO  (o.z.a.GatewayHealthIndicator) ZWEAM001I API Mediation Layer started
```
In the following table you can see each part of the default pattern in the example of the message above:

| Pattern part                                                          | Message part                         |
|-----------------------------------------------------------------------|--------------------------------------|
| `%d{yyyy-MM-dd HH:mm:ss.SSS,UTC}`                                     | `2026-07-01 07:20:27.337`            |
| `<${logbackService:-${logbackServiceName}}:%thread:${PID:- }>`        | `<ZWEAGW1:main:33885081>`            |
| `%X{userid:-}`                                                        | `ZWESVUSR`                           |
| `%-5level`                                                            | `INFO ` (padded to five characters)  |
| `\(%logger{15}\)`                                                    | `(o.z.a.GatewayHealthIndicator)`     |
| `%msg%n`                                                              | `ZWEAM001I API Mediation Layer started` |

You can edit, move, remove, or add some parts in the pattern based on your requirements.

:::note
The full documentation of Logback pattern is available on the [Logback site](https://logback.qos.ch).
:::

### Setting log levels using XML

In the single-service deployment, the `loggerLevels` property in `zowe.yaml` is the recommended approach. In the microservice deployment, or if you need more control, you can also override the root log level for specific Java packages by mounting a custom `logback.xml` and adding `<logger>` elements before the `<root>` element.

**Custom configuration example (not a shipped default) of enabling DEBUG logging for specific packages using XML:**

```xml
<configuration>
    <!-- ... existing properties and appenders ... -->

    <logger name="org.zowe.apiml.gateway" level="DEBUG"/>
    <logger name="org.zowe.apiml.security" level="DEBUG"/>
    <logger name="org.springframework.security" level="DEBUG"/>

    <root level="INFO">
        <appender-ref ref="STDOUT"/>
        <appender-ref ref="FILE"/>
    </root>
</configuration>
```

In this example:
- `org.zowe.apiml.gateway` and `org.zowe.apiml.security` log at `DEBUG` level for detailed troubleshooting of Gateway and security operations.
- `org.springframework.security` logs at `DEBUG` level to help diagnose authentication and authorization issues.
- All other packages remain at `INFO` level as specified by the root logger.

You can optionally set the level to `TRACE`, `WARN`, `ERROR`, or `OFF` depending on your needs.

:::tip
Using per-package log levels is the recommended approach for troubleshooting specific issues in production, as these log levels prevent the large log volumes which may result from setting the root level to `DEBUG`.
:::

## Related topics

For related information about API ML log messages, observability, and securing the endpoints that you use for troubleshooting, see the following articles:

* [Error Message Codes](../../troubleshoot/troubleshoot-apiml-error-codes.md): Reasons and actions for the message IDs (such as `ZWEAM511E`) that appear in API ML logs.
* [Configuring API ML observability](./observability/configuring-apiml-observability.md): Send API ML telemetry, including log signals, to an OpenTelemetry collector.
* [Customizing and interpreting API ML OpenTelemetry log signals](./observability/using-observability/customizing-and-interpreting-apiml-otel-log-signals.md): Control and read the log signals that API ML emits.
* [Configuring SAF resource checking](./configuration-saf-resource-checking.md): Authorization for protected endpoints such as `/application/loggers`, which requires `CONTROL` access to `APIML.DEBUG` on the API Gateway.
* [Configuring health check, information, and version endpoint protection](./configuration-health-endpoint-protection.md): Authentication requirements for the health, info, and version endpoints.
