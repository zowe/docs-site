# Verifying Zowe installation on z/OS

After the Zowe&trade; started task `ZWESLSTC` is running, follow the procedures applicable to your installation to verify that the components are functional. 

- [Verifying Zowe installation on z/OS](#verifying-zowe-installation-on-zos)
  - [Verifying Zowe Application Framework installation](#verifying-zowe-application-framework-installation)
  - [Verifying API Mediation Layer installation](#verifying-api-mediation-layer-installation)
  - [Verifying z/OS Services installation](#verifying-zos-services-installation)

:::note
Not all components may have been started. Which components have been started depends on your setting of the component `enabled` status in Zowe configuration file (usually `zowe.yaml`). 

**Examples:**
* If you set `enabled` to be `true` for `gateway`, `discovery` and `api-catalog`, the API Mediation Layer and z/OS Services are started.
* If you set `enabled` to be `true` for `app-server` and `zss`, the Zowe Application Framework (Zowe desktop) are started.
* Configurations that use containerization may only have `ZSS` started.

For more information, see [YAML configurations - components](../appendix/zowe-yaml-configuration.md#yaml-configurations---components).
:::

## Verifying Zowe Application Framework installation

If the Zowe Application Framework is installed correctly, you can open the Zowe Desktop from a supported browser.

From a supported browser, open the Zowe Desktop at `https://myhost:httpsPort`

where:

- **_myHost_**  
is the host on which you installed the Zowe Application Server.
- **_httpsPort_**  
is the port number value `components.app-server.port` in `zowe.yaml`. For more information, see [Configure component app-server](../appendix/zowe-yaml-configuration.md#configure-component-app-server).

  For example, if the Zowe Application Server runs on host _myhost_ and the port number that is assigned to `components.app-server.port` is 12345, you specify `https://myhost:12345`.  The web desktop uses page direct to the actual initial page which is `https://myhost:12345/ZLUX/plugins/org.zowe.zlux.bootstrap/web/index.html`. If the redirect fails, try the full URL.  

If the desktop appears but you are unable to log on, check [Cannot log into the Zowe desktop](../troubleshoot/app-framework/app-troubleshoot.md#cannot-log-in-to-the-zowe-desktop) for troubleshooting tips.


## Verifying API Mediation Layer installation

Use your preferred REST API client to review the value of the status variable of the API Catalog service that is routed through the API Gateway using the following URL:

```
https://myhost:httpsPort/apicatalog/api/v1/application/health
```

where: 

- **_myHost_**  
is the host on which you installed the Zowe API Mediation Layer.
- **_httpsPort_**  
is the port number value `zowe.externalPort` in `zowe.yaml`. For more information, see [Domain and port to access Zowe](../appendix/zowe-yaml-configuration.md#domain-and-port-to-access-zowe).

:::note
Health endpoints are protected by default. A request without credentials returns HTTP `401 Unauthorized`, which does **not** mean that API Mediation Layer is down. Supply valid credentials, as shown in the following example, or see [Configuring health check, information, and version endpoint protection](./api-mediation/configuration-health-endpoint-protection.md) to review which endpoints are protected and how to change the setting.
:::

**Example:**

The following example illustrates how to use the **curl** utility to invoke an API Mediation Layer endpoint with Basic authentication and the **awk** utility to parse out the response status variable value. The `curl` command is a powerful tool used for making HTTP requests from the command line. The `curl` command allows you to send and receive data from various protocols, including HTTP, HTTPS, FTP, and more. 

```
$ curl -v -k --silent --user '<user>:<password>' https://myhost:httpsPort/apicatalog/api/v1/application/health 2>&1 | awk '/"status":"UP"/' | awk -F\" '{print$4;}'
UP
```

Replace `<user>` and `<password>` with a valid z/OS user ID and password.
<!-- Do not publish until verified on a live system. A PAT may not work here in the single-service deployment: the health chain authenticates only through TokenAuthFilter(LocalTokenProvider) and BasicLoginFilter, and validateJwtToken accepts only the ZOWE and ZOSMF token sources, so a ZOWE_PAT Bearer token is expected to return 401.
Alternatively, send an API ML JWT or a Personal Access Token as a Bearer token by replacing `--user '<user>:<password>'` with `-H 'Authorization: Bearer <token>'`. For more information, see [Authenticating with a Personal Access Token](./api-mediation/authenticating-with-personal-access-token.md).
-->


To confirm that protection is active, send a request without credentials to an endpoint that the `apiml.health.protected` property governs, and check the HTTP status code. The following example uses the API Gateway health endpoint:

```
$ curl -k --silent --output /dev/null --write-out '%{http_code}\n' https://myhost:httpsPort/application/health
401
```

:::note
The API Catalog health endpoint that is reached through the API Gateway in the single-service deployment (`/apicatalog/api/v1/application/health`) always requires authentication, regardless of the `apiml.health.protected` property. A `401` response from that URL does not confirm the property value. Use the API Gateway endpoint for this check.
:::

Reading the health endpoints requires authentication only. Reading these endpoints does not require access to the `APIML.DEBUG` profile in the `ZOWE` class. In Zowe v3.6 and later, that profile is required only for the actuator endpoints that change the running configuration.

In the recommended single-service deployment, the `components.gateway.apiml.health.protected` property in `zowe.yaml` controls this behavior. The default value is `true`. Setting the value to `false` allows unauthenticated access to the health, info, and version endpoints that the API Gateway governs. In the microservice deployment, the Discovery Service, API Catalog, ZAAS, and Caching Service have their own `apiml.health.protected` properties. For details, see [Configuring health check, information, and version endpoint protection](./api-mediation/configuration-health-endpoint-protection.md).

-  **`-v`**  
The `-v` option stands for "verbose." When you include this option, curl provides more detailed information during the request and response process. The `-v` option displays additional information such as the request headers, response headers, and other debugging details.

- **`-k`**  
The `-k` option stands for "insecure" or "insecure SSL." When you include this option, curl allows insecure connections and bypasses SSL certificate verification. The `-k` option is useful when making requests to HTTPS URLs with self-signed certificates or when dealing with SSL certificate issues. However, it is important to note that using `-k` removes security checks and may expose you to potential security risks. Exercise caution when using this option, especially in production environments.

The response `UP` to an authenticated request confirms that API Mediation Layer is installed and is running properly. For more instructions about `curl` command, see the [tutorial](https://curl.se/docs/manual.html).

## Verifying z/OS Services installation

Zowe z/OS services usually are registered with Zowe API ML Discovery and exposed with a certain service url like `/<service>/api/v1`.

To verify a service is necessary to call any available endpoint, for example:

```
https://hostName:gatewayPort/serviceId/api/v1/version
```

* **`gatewayPort`**  
Specifies the port number that is assigned to `zowe.externalPort` in the `zowe.yaml` file used to launch Zowe. For more information, see [Domain and port to access Zowe](../appendix/zowe-yaml-configuration.md#domain-and-port-to-access-zowe).

The path `serviceId/api/v1/version` depends on a specific service. You can also use API Catalog to verify a registered service.
