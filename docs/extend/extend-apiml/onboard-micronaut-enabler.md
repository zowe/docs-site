# Onboarding a Micronaut based REST API service

This article is part of a series of onboarding guides, which outline the process of onboarding API services to the Zowe API Mediation Layer (API ML).

:::info Role: API service developer
:::

One option to onboard a REST service to the Zowe API Mediation Layer is by using the Micronaut framework. 

While using the Spring framework to develop a JVM-based service to register to the API ML is the recommended method, you can use the procedure described in this article to onboard a service using the Micronaut framework.

:::note
For more information about onboarding API services with the API ML, see the [Onboarding Overview](./onboard-overview.md).
:::

For Micronaut-related documentation, see the [Micronaut website](https://docs.micronaut.io/latest/guide/index#introduction).

- [Onboarding a Micronaut based REST API service](#onboarding-a-micronaut-based-rest-api-service)
  - [Set up your build automation system](#set-up-your-build-automation-system)
  - [Configure the Micronaut application](#configure-the-micronaut-application)
    - [Add API ML configuration](#add-api-ml-configuration)
    - [Add Micronaut configuration](#add-micronaut-configuration)
    - [(Optional) Set up logging configuration](#optional-set-up-logging-configuration)
  - [Validate successful registration](#validate-successful-registration)

## Set up your build automation system

Currently, the only build automation system for use with onboarding a Micronaut based service is _Gradle_.

1. Create a `gradle.properties` file in the root of your project if one does not already exist.

2. In the `gradle.properties` file, set the URL of the specific Artifactory containing the _SpringEnabler_ artifact. <!--SHould this be "containing the Micronaut enabler artifact" -->

    ```
    # Repository URL for getting the enabler-java artifact
    artifactoryMavenRepo=https://zowe.jfrog.io/zowe/libs-release/
    ```

3. Add the following _Gradle_ code block to the `repositories` section of your `build.gradle` file:

    ```gradle
    repositories {
        ...

        maven {
            url artifactoryMavenRepo
        }
    }
    ```

4. In the `build.gradle` file, add the micronaut enabler as a dependency:

    ```groovy
    implementation "org.zowe.apiml.sdk:onboarding-enabler-micronaut:$zoweApimlVersion"
    ```

    Note: Requires Java 17 and Micronaut Platform 4.x.

5. (Optional) Add a shadow plug-in to create a runnable jar file. Update the `gradle.build file` with a plugin:
<!--Should this shadow plugin info below be updated? What is the new info? -->
    ```
    id 'com.github.johnrengelman.shadow' version '6.1.0'
    ```

6. Specify the main class with the following script:

    ```
    application { mainClass = 'org.zowe.apiml.Application'}
    ```

7. Define the output jar file.

    Add the following script to define the output of the jar file:

    ```
    shadowJar {
            archiveBaseName.set('micronaut-enabler')
            archiveClassifier.set('')
            archiveVersion.set('1.0')
        }
    ```
   The following example shows a sample `gradle.build` file:

    **Example:**
    ```
    plugins {
        id "io.micronaut.application" version '4.6.2'
        id 'com.github.johnrengelman.shadow' version '6.1.0'
    }
   application { mainClass = 'org.zowe.apiml.Application' 
        }

    shadowJar {
        archiveBaseName.set('micronaut-enabler')
        archiveClassifier.set('')
        archiveVersion.set('1.0')
    }
    version "0.1"
    group "org.zowe.apiml"

    repositories {
        { maven { url artifactoryMavenRepo }
    }

    micronaut {
        version = "4.9.0"
        runtime "netty"
        testRuntime "junit5"
        processing {
            incremental true
            annotations "org.zowe.apiml.*"
        }
    }

    dependencies {
        implementation "org.zowe.apiml.sdk:onboarding-enabler-micronaut:$zoweApimlVersion"
    }

    java {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    ```

8. (Optional) Create a shadow jar.

    To create a shadow jar, execute the gradle `shadowJar` task. For this sample, the plugin produces the jar `micronaut-enabler-1.0.jar` in `build/libs` directory.

    You can now run your application with the command `java -jar micronaut-enabler-1.0.jar`.

9. Start the application.

    From the root directory of your project, start the application with the **`gradle run`** command.

## Configure the Micronaut application

Use a yaml file to configure your Micronaut application. 
Create the following two sections in your yaml file:

- `apiml` for API ML configuration
- `micronaut` for micronaut configuration

### Add API ML configuration

Use the following procedure to add API ML configuration to the application.yaml. 

**Follow these steps:**

1. Add the following configuration to the `apiml` section in the yaml file: 

    ```yaml
    apiml:
        enabled: true
        service:
         serviceId: ${fill.your.serviceId} # The symbolic name of the service
     #rest of the configuration
    ```

    Note: The `apiml.enabled` flag is currently ignored. The enabler always registers on startup.

    - **fill.your.service**  
    Specifies the ID of your service
  
2. Add SSL-resolving properties as shown in the following example. Ensure that you structure the nested objects within `apiml.service` as arrays. Be sure to include `-` (hyphen) before `enabled` thereby indicating the first element of the array.

**Example:**

```yaml
apiml:
    service:
        ssl:
          - enabled: true
            verifySslCertificatesOfServices: true
            protocol: TLSv1.2
            enabled-protocols: TLSv1.2
            keyStoreType: ${fill.your.keystoretype}
            trustStoreType: ${fill.your.truststoretype}

            keyAlias: ${fill.your.keyAlias}
            keyPassword: ${fill.your.keyPassword}
            keyStore: ${fill.your..keyStore}
            keyStorePassword: ${fill.your.keyStorePassword}
            trustStore: ${fill.your.trustStore}
            trustStorePassword: ${fill.your.trustStorePassword}
            ciphers: ${fill.your.ciphers}

```
:::note
For a sample of this configuration, see [API ML Onboarding Configuration Sample](./onboard-spring-boot-enabler.md#api-ml-onboarding-configuration-sample).
:::

The yaml now contains configuration to register to the API Mediation Layer. 

### Add Micronaut configuration
Once you complete API ML configuration, add configuration to provide correct mapping between API ML and micronaut parameters. 

1. Add the following yaml snippet with the micronaut configuration parameters:

    ```yaml
    micronaut:
        application:
            name: ${apiml.service.serviceId}
        server:
            port: ${apiml.service.port}
            context-path: /${apiml.service.serviceId}
            ssl:
                enabled: true
                key-store:
                    password: ${apiml.service.ssl[0].keyPassword}
                    type: ${apiml.service.ssl[0].keyStoreType}
                    path: file:${apiml.service.ssl[0].keyStore}
                key:
                    alias: ${apiml.service.ssl[0].keyAlias}
                    password: ${apiml.service.ssl[0].keyPassword}
                trust-store:
                    password: ${apiml.service.ssl[0].trustStorePassword}
                    path: file:${apiml.service.ssl[0].trustStore}
                    type: ${apiml.service.ssl[0].trustStoreType}
                port: ${apiml.service.port}
                ciphers: ${apiml.service.ssl[0].ciphers}
                protocol: ${apiml.service.ssl[0].protocol}
    ```

    - **apiml.service.serviceId**  
    Specifies the ID of your service

    - **apiml.service.port**  
    Specifies the port on which the service listens

    - **apiml.service.ssl[0].keyPassword**  
    Specifies the password that protects the key in keystore

    - **apiml.service.ssl[0].keyStoreType**  
    Specifies the type of the keystore, (Example: PKCS12)

    - **apiml.service.ssl[0].keyStore**  
    Specifies the location of the keystore 

    - **apiml.service.ssl[0].keyAlias**  
    Specifies the alias under which the key is stored in the keystore

    - **apiml.service.ssl[0].trustStorePassword**  
    Specifies the password that protects the certificates in the truststore

    - **apiml.service.ssl[0].trustStore**  
    Specifies the location of the truststore

    - **apiml.service.ssl[0].trustStoreType**  
    Specifies the type of the truststore, (Example: PKCS12)

    - **apiml.service.ssl[0].ciphers**  
    Specifies the list of ciphers that user wants to enable for TLS communication

    - **apiml.service.ssl[0].protocol**  
    Specifies the type of SSL/TLS protocol (Example: TLSv1.2)

### (Optional) Set up logging configuration

Set up custom logging configuration to have more structured output and better control of logs.

Create a `logback.xml` file in the `resources` folder and include the `application.yml`. Update the `logback.xml` file with the following configuration:

```xml
<configuration>
    <property resource="application.yml" />

    <turboFilter class="ch.qos.logback.classic.turbo.DuplicateMessageFilter">
        <AllowedRepetitions>0</AllowedRepetitions>
    </turboFilter>
    <conversionRule conversionWord="clr" converterClass="org.springframework.boot.logging.logback.ColorConverter" />
    <appender name="STDOUT" class="ch.qos.logback.core.ConsoleAppender">
        <encoder>
            <pattern>%cyan(%d{yyyy-MM-dd HH:mm:ss.SSS,UTC}) %gray(&lt;${logbackService:-${logbackServiceName}}:%thread:${PID:- }&gt;){magenta} %X{userid:-} %highlight(%-5level) %magenta(\(%logger{15}\)){cyan} %msg%n</pattern>
        </encoder>
    </appender>

    <root level="info">
        <appender-ref ref="STDOUT" />
    </root>
</configuration>
```

## Validate successful registration

After you complete the configuration, ensure that your application is visible within Zowe API ML. For more information, see [Validating the discoverability of your API service by the Discovery Service](./onboard-spring-boot-enabler.md#validating-the-discoverability-of-your-api-service-by-the-discovery-service), which describes the validation procedure common for all enablers.
