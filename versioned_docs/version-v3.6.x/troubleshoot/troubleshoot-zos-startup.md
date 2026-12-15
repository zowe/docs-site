# Troubleshooting startup of Zowe z/OS components

Review the following topics for information that can help you troubleshoot problems when installing Zowe z/OS components or starting Zowe's `ZWESLSTC` started task.

## How to check if `ZWESLSTC` startup is successful

The `ZWESLSTC` started task on z/OS brings up a number of address spaces. There is no single message that **Zowe has launched and is ready to run** as the sequence of address spaces initialization is environment-dependent. Note that the message ID `ZWED0021I` is typically the last one that is logged. More details on each subsystem and their startup messages are described in the following sections.

- [Troubleshooting startup of Zowe z/OS components](#troubleshooting-startup-of-zowe-zos-components)
  - [How to check if `ZWESLSTC` startup is successful](#how-to-check-if-zweslstc-startup-is-successful)
    - [Check the startup of API Mediation Layer](#check-the-startup-of-api-mediation-layer)
    - [Check the startup of Zowe Desktop](#check-the-startup-of-zowe-desktop)
    - [Check the startup of Zowe System Services](#check-the-startup-of-zowe-system-services)
    - [API Mediation Layer fails to start with `NoSuchMethodError` after applying v3.6 SMP/E PTFs](#api-mediation-layer-fails-to-start-with-nosuchmethoderror-after-applying-v36-smpe-ptfs)

The most complete way to check that Zowe started successfully is to check that each component successfully completed its initialization. Each component writes messages to the JES `SYSPRINT` and writes severe errors to the `STDERR` job spool file.

To learn more about the Zowe components and their role, see [Zowe Architecture](../getting-started/zowe-architecture.md). It is possible to configure Zowe to bring up only a subset of its components by using the `components.<NAME>.enabled: boolean` variables in the `zowe.yaml` file.

### Check the startup of API Mediation Layer

The API Mediation Layer has four address spaces: API Catalog, API Gateway, API Discovery and Caching Service.

To check whether the API Mediation Layer is fully initialized, look for the message `ZWEAM000I`. Each component writes a successful startup message `ZWEAM000I` to JES as shown in the following example. The message also indicates the CPU of seconds spent. In a normal startup of API ML components, each component writes a `ZWEAM000I` message as in the following example:

**Example:**

```log
2023-02-21 17:20:57.614 [35m<ZWEACS1:main:33554882>[0;39m IBMUSER [32mINFO [0;39m [36m(o.z.a.p.s.ServiceStartupEventHandler)
[0;39m ZWEAM000I Caching Service started in 43.818 seconds
...
2023-02-21 17:21:03.924 <ZWEAAC1:main:50332214> IBMUSER INFO  (o.z.a.p.s.ServiceStartupEventHandler) 
ZWEAM000I API Catalog Service started in 53.75 seconds
...
2023-02-21 12:10:08.468 <ZWEAAC1:main:83889734> ZWESVUSR INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I API Catalog Service started in 37.025 seconds
...
2023-02-21 17:21:06.368 <ZWEAGW1:main:50332206> IBMUSER INFO  (o.z.a.p.s.ServiceStartupEventHandler) ZWEAM000I Gateway Service started in 56.2 seconds
```

In addition to looking for `ZWEAM000I` in the JES log, you can also log in to the Gateway homepage and check the service status indicator. The Gateway home page is accessible on the externalPort. The default value for this port is `7554`. If there is a red or yellow tick beside one of its three services, the components are still starting.

<img src={require("../images/api-mediation/apiml-startup.png").default} alt="Zowe API Mediation Layer Startup" width="600px"/>

When all services are fully initialized, three green ticks are displayed.

<img src={require("../images/api-mediation/apiml-started.png").default} alt="Zowe API Mediation Layer Startup" width="300px"/>

### Check the startup of Zowe Desktop

During startup, Zowe Desktop loads its plug-ins and writes the message `ZWED0031I` when completed.

```log
2023-02-21 12:10:12.824 <ZWED:33558118> ZWESVUSR INFO (_zsf.install,index.js:439) ZWED0031I - Server is ready at https://example.com:7554:/zlux/ui/v1/, Plugins successfully loaded: 100% (19/19)
```

The `ZWED0031I` message includes a count of the number of loaded plug-ins as well as the total number of plug-ins, for example `Plugins successfully loaded: 100% (19/19)`. A failed plug-in load will not abort the launch of the Desktop.

If Zowe Desktop is started together with the API Gateway, the Zowe Desktop will register itself with the API Gateway. This step must be completed before a user is able to successfully log in to the Zowe Desktop. The message `ZWED0021I` indicates successful registration between the Zowe Desktop and the API Gateway. 

**Example:**

```log
2023-02-21 12:10:12.226 <ZWED:33558118> ZWESVUSR INFO (_zsf.apiml,apiml.js:309) ZWED0021I - Eureka Client Registered from 127.0.0.1. Available at https://tvt5003.svl.ibm.com:27553/zlux/ui/v1/
```

If you try to log into the Zowe Desktop too early before the Eureka client registration is complete, you may receive the message that **Authentication failed** on the login page. This is due to an incomplete API ML handshake. If authentication fails, wait for the registration to complete as indicated by the `ZWED0021I` message.

In addition to spooling to the JES `SYSPRINT` file for the Zowe `ZWESLSTC` task, the Zowe Desktop writes messages to `zowe.logDirectory/zssServer-yyyy-mm-dd-hh-ss.log`.

### Check the startup of Zowe System Services

The `zssServer` is used for system services for the Zowe Desktop.

```log
ZWES1013I ZSS Server has started. Version '3.1.0+20250108' 64-bit
```

The `zssServer` registers itself with the cross memory server running under the address space `ZWESISTC`. You can use the attach message ID `ZWES1014I` to check that this has occurred successfully. If this message contains a nonzero return code in the `cmsRC=` value, then a failure occurred. For more information on how to diagnose these, see [ZSS server unable to communicate with ZIS](./app-framework/app-troubleshoot.md#zss-server-unable-to-communicate-with-zis).

```log
ZWES1014I ZIS status - 'Ok' (name='ZWESIS_STD      ', cmsRC='0', description='Ok', clientVersion='2')
```

### API Mediation Layer fails to start with `NoSuchMethodError` after applying v3.6 SMP/E PTFs

**Symptom**

After you apply the Zowe v3.6 SMP/E PTFs (`UO06684` and `UO06685`) over an earlier Zowe runtime, such as v3.5, the API Mediation Layer fails to start and the log contains a `java.lang.NoSuchMethodError`. The SMP/E APPLY job ends with `RC=00`, and the launcher status is `0`, so neither the SMP/E return code nor the launcher status indicates a problem. The `ZWESHPAX` output contains `No cleanup actions required`, and `BOOT-INF/lib` contains two versions of the same library.

**Cause**

The `ZWESHPAX` program that extracts the PTF content removes obsolete files from the previous runtime before the program extracts the new files. `ZWESHPAX` identifies the obsolete files by using the `ZWEPAX.*.manifest.txt` file that the previous installation wrote to disk. When no manifest file exists on disk, `ZWESHPAX` treats the installation as a clean GA install, logs `No cleanup actions required`, and extracts the v3.6 files on top of the v3.5 files.

Zowe v3.6 upgrades Spring Boot from 3.x to 4.x, and the Spring Boot upgrade changes the file names of the libraries in `BOOT-INF/lib`. For example, `spring-boot-3.5.14.jar` becomes `spring-boot-4.1.1.jar`. Because the file names differ, the v3.6 libraries do not replace the v3.5 libraries, and both versions of each library remain on disk. The API ML then loads two incompatible versions of Spring Boot at the same time, and the conflict causes the `NoSuchMethodError`.

The Spring Boot file name change exposed a latent defect in `ZWESHPAX` that has existed since Zowe v3.0.0. For more information, see [issue 4963](https://github.com/zowe/zowe-install-packaging/issues/4963) in the `zowe-install-packaging` repository.

**Solution**

1. Stop Zowe.
2. Delete the `BOOT-INF/lib` directory of each affected API ML component in the Zowe runtime directory. To locate the directories, search the runtime directory for `BOOT-INF/lib`. For example, delete the shared library directory:

   ```
   rm -rf <runtime-directory>/components/apiml-common-lib/bin/BOOT-INF/lib
   ```

3. Re-apply the v3.6 PTFs so that `ZWESHPAX` extracts a complete set of v3.6 files.
4. Start Zowe and confirm that the API Mediation Layer starts without errors.

To confirm that the problem is resolved, check that `BOOT-INF/lib` contains only one version of each library, for example `spring-boot-4.1.1.jar` and not also `spring-boot-3.5.14.jar`.

:::tip
Before you apply the PTFs, check whether the `ZWEPAX.*.manifest.txt` files exist in the runtime directory. If the manifest files are missing, delete `BOOT-INF/lib` before you apply the v3.6 PTFs. For more information, see [Upgrading from Zowe Vx to Zowe V3.6](../upgrade/upgrading-zowe-v3.md).
:::
