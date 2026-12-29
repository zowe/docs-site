# Creating an Extension for API ML

Zowe allows extenders to define their own extension for API ML. Follow the steps in this article to create your extension and add it to the
API ML classpath.

:::note
In Zowe V4, the API ML sample extension (`apiml-sample-extension` and `apiml-sample-extension-package`) is no longer delivered. Build and deliver your own extension package. The Zowe V3 sample remains available in the api-layer repository as a reference for the format of the JAR and the `manifest.yaml` file.
:::

**Follow these steps:**

1. Create a JAR file from your extension. See the [Zowe V3 API ML sample extension](https://github.com/zowe/api-layer/tree/09b936e558868f47d6363c57e32191bd6ccc88e7/apiml-sample-extension) to model the format of the JAR.
2. Create a `manifest.yaml` with the following structure. See the Zowe V3 sample [`manifest.yaml`](https://github.com/zowe/api-layer/blob/09b936e558868f47d6363c57e32191bd6ccc88e7/apiml-sample-extension-package/src/main/resources/manifest.yaml) to model the format of the yaml file.     

For more information, see [Packaging z/OS extensions](../packaging-zos-extensions.md).

   **Example:**
    ```yaml
    ---
    name: apiml-extension
    # Component identifier. This identifier matches artifact path in Zowe Artifactory https://zowe.jfrog.io/.
    id: org.zowe.apiml.sdk.apiml-extension-package
    # Component version is defined in gradle.properties for Gradle project
    # Human readable component name
    title: Your extension for API ML
    # Human readable component description
    description: JAR that contains the API ML extension.
    license: EPL-2.0
    repository:
      type: git
      url: https://github.com/zowe/api-layer.git
    build:
      branch: "{{build.branch}}"
      number: "{{build.number}}"
      commitHash: "{{build.commitHash}}"
      timestamp: "{{build.timestamp}}"
    # The following block contains all the extensions directory path
    # (or file path) that will be included in the API ML
    gatewaySharedLibs:
      - path/to/my/lib1/
      - path/to/my/lib2/
    ```

The extension directory `<instance>/workspace/gateway/sharedLibs/` is then added to the API ML class path as part of the Zowe instance preparation.

:::note
The paths defined under `gatewaySharedLibs` can either be a path to the directory where the extensions JARs are located, or a path to the files. 
:::

**Example:**
   ```yaml
    gatewaySharedLibs:
      - path/to/my/lib1/extension1.jar
      - path/to/my/lib2/extension2.jar
   ```

After the JAR file and `manifest.yaml` are customized according to your application, the extension is extracted, scanned and added to the extension directory during the Zowe instance preparation. When API ML starts, API ML loads the extension. 

The extension should now be correctly added to the API ML classpath. 

:::note
In Zowe V4, API ML loads extensions only from the directories that the Zowe instance preparation creates for `gatewaySharedLibs`. The `apiml-common-lib` component and the `CMMN_LB` variable are no longer used.
:::

## Call the REST endpoint for validation 

Follow these steps to validate that you can call the REST endpoint defined in the controller of your extension through API ML. The example uses the endpoint of the Zowe V3 sample extension:

1. Call the `https://<hostname>:<apimlPort>/api/v1/greeting` endpoint through API ML.
2. Verify that you receive the message, `Hello, I'm a sample extension!` as the response.
