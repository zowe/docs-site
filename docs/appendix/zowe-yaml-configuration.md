# Zowe YAML server configuration file reference

Zowe v3 uses a YAML configuration file for server installation, configuration, and runtime. This file is usually referred to as the Zowe configuration YAML file or the `zowe.yaml` file. YAML is a human-friendly data serialization language for all programming languages. To learn more about YAML specifications, see [https://yaml.org/](https://yaml.org/). For a free, offline YAML validator to help validate your syntax, download the [Red Hat's VS Code YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml).

Content within the YAML file is documented by and validated against schema files which are shipped within Zowe and extended by Zowe extensions.
For details on the schema technology and where to find the schema files within our source code, see [JSON-Schema validation](../user-guide/configmgr-using.md#json-schema-validation) in the article _Zowe Configuration Manager_.

:::note

In the following sections, we refer to configuration keys by using the concatenation of key names and dots. For example, if you want to update the configuration key `zowe.certificate.keystore.type` with the value `PKCS12`, you should set the value for this entry in the `zowe.yaml`:

```yaml
zowe:
  certificate:
    keystore:
      type: PKCS12
```

:::

### High-level overview of YAML configuration file

The YAML configuration file has few high-level sections:

- **zowe**  
 Defines global configurations specific to Zowe, including default values.
- **java**  
 Defines Java configurations used by Zowe components.
- **node**  
 Defines node.js configurations used by Zowe components.
- **zOSMF**  
 Tells Zowe your z/OSMF configurations.
- **components**  
 Defines detailed configurations for each Zowe component or extension. Each component or extension might have a key entry under this section. For example, `components.gateway` is the configuration for the API Mediation Layer Gateway service.
- **haInstances**  
 Defines customized configurations for each High Availability (HA) instance. You should predefine all Zowe HA instances you want to start within your Sysplex.

### Extract sharable configuration out of zowe.yaml

The Zowe YAML configuration file supports splitting into several files or PARMLIB members. This can help simplify grouping configuration changes by type or owner.
For details, see [Splitting configuration into multiple storage types](../user-guide/configmgr-using.md#splitting-configuration-into-multiple-storage-types).

### Creating portable references

The Zowe YAML configuration file has template logic for relating one value to another, a system environment variable or symbol, and the possibility to add conditional behavior.
This template logic can help to make your configuration portable between systems that need slightly different behavior while retaining the same configuration file.
For details, see [Configuration templates](../user-guide/configmgr-using.md#configuration-templates) in the article _Zowe Configuration Manager_.

### Configuration override - defaults.yaml

Values for global configuration and components are defined in the [`defaults.yaml`](https://github.com/zowe/zowe-install-packaging/blob/v3.x/master/files/defaults.yaml) file. This file is always merged with current `configs` when `configmgr` is used.

For example, if you decide to remove the `zowe.job` section by commenting or deleting, the `zowe.job` section reappears  after merging with the defaults. 

**Example of initial user config:**

  ```yaml
  zowe:
    job:
    # Zowe JES job name
      name: ZW3SV1
    # Prefix of component address space
      prefix: ZW31
  ```
**Example of modified user config - `zowe.job` commented out:**

  ```yaml
  zowe:
    # job:
    # Zowe JES job name
    # name: ZW3SV1
    # Prefix of component address space
    # prefix: ZW31
  ```

**Example of merged result:**

  ```yaml
  zowe:
    job:
      name: ZWE1SV
      prefix: ZWE1
  ```
:::note
To disable a component which is defined enabled in [`defaults.yaml`](https://github.com/zowe/zowe-install-packaging/blob/v3.x/master/files/defaults.yaml), ensure that you have a definition of that component in your config, and change `enabled: true` to `enabled: false`. Deleting or commenting out a component does not disable the component.
:::

### Configuration override - inside zowe.yaml

In the `zowe.yaml`, you can define default values which can be overridden in more granular level configurations. This can happen in several ways:

- The component can override the default certificate configuration. For the specific entry of certification configuration that is not overridden, the configuration falls back to default configurations.  
<!-- Is the following example and example of the user modified configuration? -->
  **Example:**

  ```yaml
  zowe:
    certificate:
      keystore:
        type: PKCS12
        file: /global/zowe/keystore/localhost/localhost.keystore.p12
        password: password
        alias: localhost
      truststore:
        type: PKCS12
        file: /global/zowe/keystore/localhost/localhost.truststore.p12
        password: password
      pem:
        key: /global/zowe/keystore/localhost/localhost.key
        certificate: /global/zowe/keystore/localhost/localhost.cer
        certificateAuthorities: /global/zowe/keystore/local_ca/local_ca.cer
  components:
    app-server:
      certificate:
        keystore:
          alias: app-server
        pem:
          key: /global/zowe/keystore/localhost/app-server.key
          certificate: /global/zowe/keystore/localhost/app-server.cer
  ```
  In this example, the App Server uses the certificate alias `app-server` instead of `localhost` from the same keystore defined in `zowe.certificate.keystore.file`. Note that the service uses the same truststore defined in `zowe.certificate.truststore.file`.

- Zowe high availability (HA) instance component configuration `haInstances.<ha-instance>.components.<component>` can override global level component configurations `components.<component>`. Any configuration in the `components.<component>` level can be overridden in the `haInstances.<ha-instance>.components.<component>` level. 

**Example:**

  ```yaml
  components:
    app-server:
      enabled: true
      port: 8544
  haInstances:
    lpar2a:
      components:
        app-server:
          enabled: false
    lpar2b:
      components:
        app-server:
          port: 28544
  ```
  
  In this example configuration, the App Server on `lpar2a` HA instance will not be started. On `lpar2b` HA instance, the App Server will be started but on port 28544.

### YAML configurations - certificate

In Zowe YAML configuration, the certificate definition shares the same format which can be used in several configuration entries. For example, `zowe.certificate`, `components.<component>.certificate`, and `haInstances.<ha-instance>.components.<component>.certificate`. The certificate definition might include the following entries:

- **keystore.type**  
 Specifies the type of the keystore. If you are using keystore, this value usually should be `PKCS12`. If you are using z/OS keyring, this value should be one of `JCEHYBRIDRACFKS`, `JCECCARACFKS`, `JCERACFKS`.

- **keystore.file**  
 Specifies the path of the keystore file. If you are using keyring, this should look like `safkeyring://<keyring-owner>/<keyring-name>`. For example, `safkeyring://ZWESVUSR/ZoweKeyring`.

- **keystore.password**  
 Specifies the password of the keystore.

- **keystore.alias**  
 Represents the alias name of the certificate stored in keystore. If you are using keyring, this is the certificate label connected to the keyring.

- **truststore.type**  
 Specifies the type of the truststore file. If you are using keystore, this value usually should be `PKCS12`. If you are using z/OS keyring, this value should be one of `JCEHYBRIDRACFKS`, `JCECCARACFKS`, `JCERACFKS`.

- **truststore.file**  
 Specifies the path to the truststore file. If you are using keyring, this should look like `safkeyring://<keyring-owner>/<keyring-name>`, and usually will be the same value of `keystore.file`.

- **truststore.password**  
 Specifies the password of the truststore.

- **pem.key**  
 Specifies the private key file in PEM format. This can be used by applications that do not support either PKCS12 keystore format or z/OS keyring.

- **pem.certificate**  
 Specifies the public key file in PEM format. This can be used by applications that do not support either PKCS12 keystore format or a z/OS keyring.

- **pem.certificateAuthorities**  
 Specifies certificate authorities in PEM format. This can be used by applications that do not support either PKCS12 keystore format or a z/OS keyring.

### YAML configurations - zowe

The high-level configuration `zowe` supports these definitions:

#### Directories

- **zowe.runtimeDirectory**  
 Specifies the runtime directory where Zowe is installed.

- **zowe.logDirectory**  
 Some Zowe components write logs to file system. This parameter specifies which directory should be used to store log files.

- **zowe.workspaceDirectory**  
 Specifies components where they can write temporary runtime files.

- **zowe.extensionDirectory**  
 Specifies the location of the runtime of all your extensions.

 #### Zowe Job

- **zowe.job.name**  
 Specifies the Zowe job name for the ZWESLSTC started task.

- **zowe.job.prefix**  
 Specifies the Zowe address space prefix for Zowe components.

#### Domain and port to access Zowe

- **zowe.externalDomains**  
 Specifies a list of external domains to be used by the Zowe instance. This configuration is an array of domain name strings.
 In Sysplex deployment, this value is the DVIPA domain name defined in Sysplex Distributor. For example,

   ```yaml
   zowe:
    externalDomains:
    - external.my-company.com
    - additional-dvipa-domain.my-company.com
   ```

 In Kubernetes deployment, this value is the domain name you will use to access your Zowe running in a Kubernetes cluster.

- **zowe.network.allowedDomains**  
Specifies a list of trusted hostnames and domain patterns, exact IPv4/IPv6 addresses, and IPv4/IPv6 CIDR ranges that the API Mediation Layer uses when validating service registration metadata. A service registration is rejected if any hostname or IP address referenced in its metadata (such as the service instance IP, base connection URLs or documentation endpoints) does not match an entry in this list. Supports exact hostnames, wildcard prefixes for subdomains (for example, `*.example.com`, which matches any hostname ending in `.example.com`), exact IP addresses (such as `192.168.1.50` or `2001:db8::1`), and CIDR ranges (such as `10.0.0.0/24` or `2001:db8::/32`).

  :::note
  Hostname wildcard matching is distinct from IP-range matching. CIDR is an allowlist-entry syntax used to define IP ranges. CIDR is not a valid host portion of a service URL. API ML evaluates literal IPs found in service URLs against the configured CIDR entries.
  :::

  If left unconfigured, the Discovery Service aggregates a base allowlist from your environment configuration. Any values explicitly provided in this parameter are appended to this default list. By default, the system automatically trusts:
  * `zowe.externalDomains` (in both single instance and HA setups)
  * `haInstances.<id>.hostname` (for HA setups)
  * The target hostname defined for z/OSMF under the `zOSMF` configuration block
  * The following built-in community and vendor documentation domains:
    * `www.ibm.com`
    * `zowe.github.io`
    * `www.zowe.org`
    * `techdocs.broadcom.com`  
  :::note
  For full configuration details, IP/CIDR matching examples, and troubleshooting, see [Configuring allowed domains and IP addresses for service registration](../user-guide/api-mediation/config-allowed-domains-for-service-reg.md).
  :::

- **zowe.externalPort**  
 Specifies the port that is to be exposed to external Zowe users. By default, this value is set based on Zowe API ML Gateway port.
 In Sysplex deployment, this is the DVIPA port defined in Sysplex Distributor. For more information, see [Configure Sysplex Distributor](../user-guide/configure-sysplex.md#configuring-sysplex-distributor). 
 In Kubernetes deployment, this value is the Gateway Service port to be exposed externally.

#### Extra environment variables

- **zowe.environments**  
 Defines extra environment variables to customize the Zowe runtime. This configuration is a list of key / value pairs.
 **Example:**

   ```yaml
   zowe:
    environments:
      MY_NEW_ENV: value-of-my-env
   ```

 :::note
 Variables defined here are global to all Zowe components, on all HA instances.

 An example use case is to override system-wide environment variables for the Zowe runtime, such as the directory to use for temporary files.
 :::

#### Certificate

- **zowe.certificate**  
 Specifies the northbound certificate facing Zowe users.
- **zowe.verifyCertificates**
  Specifies how Zowe is to validate the certificates used by components or external service(s) like z/OSMF.  
   **Possible values:**
  * `STRICT`: This is the default value. Zowe validates if the certificate is trusted in Zowe's trust store and if the certificate Command Name and Subject Alternative Name (SAN) is validated. This is recommended for the best security.
  * `NONSTRICT`: Zowe validates if the certificate is trusted in Zowe's trust store. In this mode, Zowe does not validate certificate Common Name and Subject Alternative Name (SAN). This option does not have the highest security level but allows you to try out Zowe when you do not have permission to fix the certificate used by external services like z/OSMF.

#### Launcher and launch scripts

Launcher is the program behind the `ZWESLSTC` started task.

- **zowe.launcher**  
 The launcher section defines defaults about how the Zowe launcher acts on components.

- **zowe.launcher.restartIntervals**  
 An array of positive integers that defines how many times a component attempts to be restarted if it fails, and how much time to wait in seconds for that restart to succeed before retrying.

- **zowe.launcher.minUptime**  
 Specifies the minimum amount of time a Zowe component should be running in order to be declared as started successfully.

- **zowe.launcher.shareAs**  
 Specifies if the launcher should start components in the same address space. See documentation for [_BPX_SHAREAS](https://www.ibm.com/docs/en/zos/2.4.0?topic=shell-setting-bpx-shareas-bpx-spawn-script) for details.

- **zowe.launchScript.logLevel**  
 Set to `debug` or `trace` to enable different levels of debug messages from Zowe launch scripts. This setting might help troubleshoot issues during Zowe start.

- **zowe.launchScript.startupChecks.zosmfjwt**  
 Specifies the behavior of the startup check that validates whether z/OSMF JWT support is usable when Zowe is configured to use z/OSMF JWT authentication. This check is available since Zowe v3.6.0. You can run the same check manually with the `zwe validate zosmf jwt` command.  
 **Possible values:**
  * `exit`: If the check fails, Zowe startup stops.
  * `warn`: This is the default value. If the check fails, Zowe logs a warning and continues to start.
  * `disabled`: Zowe does not run the check.

 ```yaml
 zowe:
   launchScript:
     startupChecks:
       zosmfjwt: warn
 ```

#### System messages

Duplicate the log messages into the SYSLOG according to `zowe.sysMessages` items.

- **zowe.sysMessages**  
 The array of message IDs or any text. Wildcards are not supported.

- **zowe.sysMessageTrim**  
  Specifies to trim SYSLOG message and print only from the matching message ID or text.

```yaml
zowe:
  sysMessageTrim: true
  sysMessages:
  #   # API ML components ready
    - "ZWEAM001I"
```
:::note
For example, when the `ZWEAM001I` is issued, `zowe.sysMessageTrim` controls the start of the SYSLOG message:
- `zowe.sysMessageTrim=false`   
The SYSLOG message contains the timestamp and other text:
```
2026-06-06 01:02:03.045 <ZWEAGW1:main:12345678> ZWESVUSR INFO ZWEAM001I Mediation Layer started 
```

- `zowe.sysMessageTrim=true`  
The SYSLOG message starts at matching ID `ZWEAM001I`:
```
ZWEAM001I Mediation Layer started
```
:::

#### Setup

Zowe YAML configuration uses the `zowe.setup` section to instruct how Zowe should be installed and configured. This section is optional for Zowe runtime and only applies to `zwe install` and `zwe init` commands.

```yaml
zowe:
  setup:
    dataset:
      prefix: IBMUSER.ZWE
      parmlib: IBMUSER.ZWE.CUST.PARMLIB
      jcllib: IBMUSER.ZWE.CUST.JCLLIB
      authLoadlib: IBMUSER.ZWE.CUST.ZWESALL
      authPluginLib: IBMUSER.ZWE.CUST.ZWESAPL
    security:
      product: RACF
      groups:
        admin: ZWEADMIN
        stc: ZWEADMIN
        sysProg: ZWEADMIN
      users:
        zowe: ZWESVUSR
        zis: ZWESIUSR
      stcs:
        zowe: ZWESLSTC
        zis: ZWESISTC
        aux: ZWESASTC
    certificate:
      type: PKCS12
      dname:
        caCommonName:
        commonName:
        orgUnit:
        org:
        locality:
        state:
        country:
      validity: 3650
      pkcs12:
        directory: /global/zowe/keystore
        lock: true
        name: localhost
        password: password
        caAlias: local_ca
        caPassword: local_ca_password
        import:
          keystore:
          password:
          alias:
      keyring:
        owner:
        name: ZoweKeyring
        label: localhost
        caLabel: localca
        import:
          dsName:
          password:
        connect:
          user:
          label:
        zOSMF:
          ca:
          user: IZUSVR
      san:
        - zos.my-company.com
        - internal-lpar1.zos.my-company.com
        - internal-lpar2.zos.my-company.com
        - internal-lpar3.zos.my-company.com
      importCertificateAuthorities:
        - 
    vsam:
      mode: NONRLS
      volume: VOL123
      storageClass:
```
- **zowe.setup.dataset.prefix**  
Specifies where the `SZWEAUTH` data set is installed.

- **zowe.setup.dataset.parmlib**  
Specifies the user custom parameter library. The Zowe server command may generate sample PARMLIB members and stores in this library.

- **zowe.setup.dataset.jcllib**  
Specifies the custom JCL library. The Zowe server command may generate sample JCLs and put into this data set.

- **zowe.setup.dataset.authLoadlib**  
Specifies the user custom APF LOADLIB. This field is optional. If this parameter is defined, members of `SZWEAUTH` are copied over to this data set to be APF authorized. If this parameter is not defined, `SZWEAUTH` from `zowe.setup.dataset.prefix` is APF authorized.

- **zowe.setup.dataset.authPluginLib**  
Specifies the user custom APF PLUGINLIB. Zowe ZIS plug-ins can be installed into this load library. This loadlib requires APF authorize.

- **zowe.setup.security.product**  
Specifies the security product. Can be `RACF`, `ACF2`, or `TSS`. This configuration is optional. The default value is `RACF`.

- **zowe.setup.security.groups.admin**  
Specifies the group for Zowe administrators. This configuration is optional. The default value is `ZWEADMIN`.

- **zowe.setup.security.groups.stc**  
Specifies the group for Zowe started tasks. This configuration is optional. The default value is `ZWEADMIN`.

- **zowe.setup.security.groups.sysProg**  
Specifies the system programmer user ID/group. This configuration is optional. The default value is `ZWEADMIN`.

- **zowe.setup.security.users.zowe**  
Specifies the userid for Zowe started task. This configuration is optional. The default value is `ZWESVUSR`.

- **zowe.setup.security.users.zis**  
Specifies the userid for ZIS started task. This configuration is optional. The default value is `ZWESIUSR`.

- **zowe.setup.security.stcs.zowe**  
 Specifies the Zowe started task name. This configuration is optional. The default value is `ZWESLSTC`.

- **zowe.setup.security.stcs.zis**  
  Specifies the ZIS started task name. This configuration is optional. The default value is `ZWESISTC`.

- **zowe.setup.security.stcs.aux**  
  Specifies ZIS AUX started task name. This configuration is optional. The default value is `ZWESASTC`.

- **zowe.setup.certificate.type**  
Specifies the type of certificate. Valid values are `PKCS12` (USS keystore) or `JCE*` (z/OS keyring: `JCEKS`, `JCECCAKS`, `JCERACFKS`, `JCECCARACFKS` and `JCEHYBRIDRACFKS`).

- **zowe.setup.certificate.dname**  
Specifies the distinguished name of the certificate. You can define `caCommonName`, `commonName`, `orgUnit`, `org`, `locality`, `state`, and / or `country`. These configurations are optional.

- **zowe.setup.certificate.validity**  
Specifies the validity days of the certificate. This is optional.

- **zowe.setup.certificate.san**  
Specifies the `Subject Alternative Name`(s) of the certificate if they are different from `zowe.externalDomains`. Note that for `JCERACFKS` type, with limitation of RACDCERT command, this should contain exact one hostname (domain) and one IP address.
- **zowe.setup.certificate.importCertificateAuthorities**  
Specifies the list of certificate authorities to be imported to the Zowe `PKCS12` keystore or `JCERACFKS` keyring. Note that for JCERACFKS, only a maximum 2 CAs are supported. For `PKCS12` certificates, ensure this value is the USS files in PEM format. For `JCERACFKS` certificates, ensure this value represents certificate labels on the z/OS system.

**For `PKCS12` certificate users**

<details>
<summary>Click here to review the following parameters for PKCS12 certificate users. </summary>

- **zowe.setup.certificate.pkcs12.directory**  
Specifies the directory where the PKCS12 keystore and truststore are stored. This value is required if `zowe.setup.certificate.type` is `PKCS12`.
- **zowe.setup.certificate.pkcs12.lock**  
Specifies a boolean configuration to indicate if the PKCS12 keystore directory is to be locked only for Zowe runtime user and group. The default value is `true`.
- **zowe.setup.certificate.pkcs12.name** and **zowe.setup.certificate.pkcs12.caAlias**  
  These parameters customize the keystore and truststore. These configurations are optional.
- **zowe.setup.certificate.pkcs12.password** and **zowe.setup.certificate.pkcs12.caPassword**  
These parameters specify the passwords that protect the keystore and the self-signed certificate authority keystore. These configurations are optional.  
  For keystore (`PKCS12`) scenarios only, if either password is left at its default value (`password` or `local_ca_password`), `zwe init certificate` generates a random password instead. Keyring scenarios are not affected.
  - If you run the command with `--update-config`, the command writes the generated password to your `zowe.yaml` configuration file. No action is needed.
  - If you run the command without `--update-config`, the command displays the generated password once in its output. As the system programmer, you must save the generated password and add it to your `zowe.yaml` yourself, because the keystore cannot be opened without it.

  :::caution  
  If you have scripts or automation that use the literal default password to open the keystore, the automation owner must update them to use the generated password.
  :::

- **zowe.setup.certificate.pkcs12.import.keystore**  
 Specify this parameter if you already acquired certificates from another CA, stored them in PKCS12 format, and want to import into Zowe PKCS12 keystore.
- **zowe.setup.certificate.pkcs12.import.password**  
Specifies the password for keystore defined in `zowe.setup.certificate.pkcs12.import.keystore`.
- **zowe.setup.certificate.pkcs12.import.alias**  
Specifies the original certificate alias defined in `zowe.setup.certificate.pkcs12.import.keystore`. After import, the certificate is saved as an alias specified in `zowe.setup.certificate.pkcs12.name`.

</details>
<br />

**For `JCERACFKS` certificate (z/OS keyring) users**

<details>
<summary>Click here to review the following parameters for JCERACFKS certificate users.</summary>

- **zowe.setup.certificate.keyring.owner**  
Specifies the keyring owner. It's optional and default value is `zowe.setup.security.users.zowe`. If it's also not defined, the default value is `ZWESVUSR`.
- **zowe.setup.certificate.keyring.name**  
Specifies the keyring name to be created on z/OS. This is required if `zowe.setup.certificate.type` is `JCERACFKS`.
- **label** and **caLabel**  
Specify these parameters under `zowe.setup.certificate.keyring` to let Zowe generate a new certificate.  
The default value of `label` is `localhost`. The default value of `caLabel` is `localca`.
- To import a certificate stored in an MVS data set into Zowe keyring, use the following parameters:
  * **zowe.setup.certificate.keyring.connect.dsName**  
  This value is required to inform Zowe about the data set where the certificate stored.
  * **zowe.setup.certificate.keyring.connect.password**  
  Specifies the password when importing the certificate.
  * **zowe.setup.certificate.keyring.label**  
  Specifies the label of the certificate to be  imported.
- To connect an existing certificate into a Zowe keyring apply the following parameters:
  * **zowe.setup.certificate.keyring.connect.user**  
  This parameter is required and specifies the owner of an existing certificate. This field can have the value of `SITE`.
  * **zowe.setup.certificate.keyring.connect.label**  
  This parameter is required and specifies the label of an existing certificate.
- When `zowe.verifyCertificates` is `STRICT` or `NONSTRICT`, and z/OSMF host (`zOSMF.host`) is provided, Zowe attempts to trust the z/OSMF certificate.
  * **For RACF**  
  If the CA of the z/OSMF is not in the Zowe truststore, you can define it using
`zowe.setup.certificate.keyring.zOSMF.user` and label `zowe.setup.certificate.keyring.zOSMF.ca`  

    **Example:**  
    ```
    zowe.setup.certificate.keyring.zOSMF.user: CERTAUTH  
    zowe.setup.certificate.keyring.zOSMF.ca: ZOSMFCA
    ```
  <!-- Original text: Zowe attempts to automatically detect the z/OSMF CA based on the certificate owner specified by
    `zowe.setup.certificate.keyring.zOSMF.user`. The default value of this field is `IZUSVR`. If the automatic detection fails, define `zowe.setup.certificate.keyring.zOSMF.ca` to indicate the label of the z/OSMF root certificate authority. -->
  * **For ACF2 or TSS (Top Secret)**  
  `zowe.setup.certificate.keyring.zOSMF.ca` is required to indicate the label of the z/OSMF root certificate authority.

- **zowe.setup.vsam.mode**  
Indicates if VSAM utilizes Record Level Sharing (RLS) services. Valid values are `RLS` or `NONRLS`.
- **zowe.setup.vsam.volume**  
Indicates the name of volume. This field is required if VSAM mode is `NONRLS`.
- **zowe.setup.vsam.storageClass**  
Indicates the name of RLS storage class. This field is required if VSAM mode is `RLS`.

</details>


### YAML configurations - java

The high-level configuration `java` supports these definitions:

- **home**  
 Specifies the path to the Java runtime directory.

### YAML configurations - node

The high-level configuration `node` supports these definitions:

- **home**  
 Specifies the path to the Node.js runtime directory.

:::tip
Ensure the value of `node.home` in the `zowe.yaml` is visible to the Zowe STC users, and contains `bin/node`.
**Example:**
```
node:
  home: "/usrlppSysplex/nodejs/node-v18.18.2"
```
This value is valid only when the path `/usrlppSysplex/nodejs/node-v18.18.2/bin/node` exists. If you observe output of `node:...FSUM7351 not found`, check that the value contains `bin/node`.
:::

### YAML configurations - zOSMF

The high-level configuration `zOSMF` supports the following definitions:

- **zOSMF.host**  
 Specifies the hostname of your z/OSMF instance.

- **zOSMF.port**  
 Specifies the port of your z/OSMF instance.

- **zOSMF.applId**  
 Specifies the application ID of your z/OSMF instance. If not set, the default is `IZUDFLT`.

### YAML configurations - components

All Zowe components and extensions can have a dedicated section under the `components` high-level configuration.

In this section, _component_ represents any Zowe components or extension. For all components and extensions, the following parameters are the common definitions:

- **components._component_.enabled**  
Specifies if the component should be started in this Zowe instance, thereby providing control over each component instead of a group.
- **components._component_.certificate**  
 Allows for customization for a component to use a different certificate from default values. This section follows the same format defined in [YAML configurations - certificate](#yaml-configurations---certificate). If this parameter is not customized, the component uses certificates defined in `zowe.certificate`.

- **components._component_.launcher**  
 Specifies if a specific component has a launcher section which overrides the overall Zowe Launcher default defined in `zowe.launcher`.

#### Configure API Mediation Layer Global Logging

- **components.apiml.logging.level**  
Configures the logging verbosity for the API ML when running in **single-service deployment** mode. (Options are `quiet`, `info`, or `debug`)  
**Default:** `info`
  
- **components._component_.logging.level**  
Configures the logging verbosity for individual API Mediation Layer microservices when running in **microservice deployment** mode.  
  **Possible components:** 
  * `gateway`
  * `discovery`
  * `api-catalog`
  * `caching-service`
  * `zaas`

  **Possible logging level values:**
  * `quiet`: Minimizes spool usage. Filters routine framework noise but retains critical startup notifications, authentication provider initialization, warnings, and errors.
  * `info`: The standard baseline configuration. Preserves default operational logging, including all standard info, warning, and error messages.
  * `debug`: Provides full diagnostic tracing for troubleshooting. Equivalent to setting the legacy debug property to true.

  :::note Backwards Compatibility  
  Legacy debug parameters remain fully functional for backwards compatibility and take absolute precedence over new `logging.level` settings. 

  The scope of these legacy overrides depends on your deployment mode:
  * **Single-Service Deployment:** The legacy parameter `components.apiml.debug: true` takes precedence and forces a resolution to `debug`, overriding `components.apiml.logging.level`.
  * **Microservice Deployment:** Individual service parameters such as `components.gateway.debug: true` take precedence and force a resolution to `debug` for that specific microservice, overriding settings like `components.gateway.logging.level`.
  :::

* **components.apiml.logging.debug._feature_**  
Enables targeted debug logging for specific API ML features in single-service deployment mode. Ensure that `components.apiml.debug` is set to `false` when using this parameter.  
**Default:** `false` (disables targeted debug logging for the specific API ML feature)

  Supported features:  
  * **Core routing and registry:** `gateway`, `discovery`, `catalog`, and `caching`
  * **Security operations:** `authentication`
 
* **components.apiml.logging.toFile.enabled**  
When set to `true`, routes API ML logs to a dedicated file. Note that if any debug feature is enabled, this is automatically forced to `true`.  
**Default:** `false` (file routing, wherein logs go only to your standard output stream (stdout/spool), is disabled)

* **components.apiml.logging.toFile.debugOnly**  
When set to `true`,`DEBUG` and `TRACE` level messages are written to the log file. This reduces the amount of logging statements going to your standard output stream (stdout/spool). Note that enabling debug also triggers additional `INFO` level messages that will continue to be routed to your standard output stream (stdout/spool).
**Default:** `false` (all standard logs are written to both your standard output stream (stdout/spool) and the log file (if `toFile.enabled` is `true`)) 
**Note:** `components.apiml.logging.toFile.enabled` must also be `true`, otherwise this setting is ignored.

#### Configure component gateway

These configurations can be used under the `components.gateway` section:

- **port**  
 Specifies the port which the Gateway should start on. This value must be a valid port number.

- **debug**  
Specifies whether standard debug logging is enabled for the Gateway component. Set to `true` to enable verbose internal logging without enabling modification capabilities.
- **spring.profiles.active**  
Specifies the active Spring profiles for the Gateway component. Set to `"debug-control"` to enable debug mode with **modify-with-SAF access**, which allows you to dynamically alter configurations (such as changing log levels). Proper SAF authorization to the `APIML.DEBUG` resource in ZOWE class is required.
- **apiml.connectionTimeout**  
  Specifies the value in milliseconds which corresponds to the period in which API ML should establish a single, non-managed connection with the service. If omitted, the default value specified in the API ML Gateway service configuration is used.

- **apiml.connection.idleConnectionTimeoutSeconds**  
  Specifies how long the connection to southbound remains open without communication. The default value is 5 seconds. The unit is in seconds.

- **apiml.health.protected**  
  Specifies if the health check, information, and version endpoints are accessible with or without authentication. This property governs the following endpoints: `/application/health`, `/application/info`, `/application/version`, `/gateway/version`, and `/gateway/api/v1/version`. The default value is `true`.

- **components.gateway.apiml.connection.timeout**  
  Specifies the global timeout in milliseconds for connections from the Gateway to services. To set a timeout for a single service, use the service's `apiml.connectTimeout` metadata instead. The default value is 60000.

- **apiml.gateway.servicesToDisableRetry**  
 Specifies a comma-separated list of service IDs for which automatic retries are disabled. Disabling retry for services where retries are not required helps prevent potential memory issues when handling requests with large payloads to the service. This parameter applies to Zowe version 3.3.0 and later versions. 

- **apiml.security.enableStrictUrlValidation**  
  Specifies whether the Gateway strictly validates request URLs. When set to `true` (default), the Gateway rejects requests containing encoded slashes, backslashes, semicolons, and similar encoded characters. When set to `false`, validation is relaxed for routed traffic, while Gateway-internal endpoints remain strictly validated. 

- **apiml.security.x509.enabled**  
 Specifies if client certificate authentication functionality through ZSS is enabled. Set this parameter to `true` to enable the client certificate authentication functionality through ZSS.

- **apiml.security.x509.externalMapperUrl**  
 Specifies the URL where the Gateway can query the mapping of client certificates.

- **apiml.security.auth.jwt.customAuthHeader**  
 Provides a valid JWT for the southbound service in the custom header. A valid value is any valid name for an HTTP header. 

- **apiml.security.auth.passticket.customAuthHeader**  
 Provides PassTickets for the southbound service in the custom header. A valid value is any valid name for an HTTP header.

- **apiml.security.auth.passticket.customUserHeader**  
 Provides User Info when a PassTicket is provided in the custom header. A valid value is any valid name for an HTTP header.

- **apiml.security.auth.provider**  
 Specifies the authentication provider used by the API Gateway. Valid options are `saf` or `zosmf`. The application fallback is `zosmf`. New installations that use the install examples (PSWI) set `saf`.

 :::caution
If Zowe and z/OSMF run on different LPARs with separate, unshared security data bases (`RACF`, `ACF2`, or `TSS`), make the following configuration changes:
1. Change `auth.provider` to `saf`: By default (`zosmf`), Zowe authenticates via z/OSMF, which returns a 401 failure if the user only exists in the Zowe LPAR's data base. Setting auth.provider to saf authenticates users directly against the local LPAR's security manager, removing the z/OSMF dependency.
2. Remove `jwtAutoconfiguration`: Do not configure this property (for example, `ltpa` or `jwt`) when using the `saf` provider. Those token settings are exclusive to the `zosmf` provider and are ignored when Zowe bypasses z/OSMF.
:::
- **apiml.security.auth.zosmf.serviceId**  
 Allows customization of the service id in case `zosmf` is specified as an authentication provider. The default value is `ibmzosmf`. The z/OSMF APPLID that Zowe maps at startup comes from the global `zOSMF.applId`, not from this property. In multi-service deployments the `z/OSMF/auth` settings are read by the ZAAS service, so a value under `components.zaas.apiml.security.auth.*` takes precedence over `components.gateway.*`.

- **apiml.security.auth.zosmf.jwtAutoconfiguration**  
 Customizes the behavior of the Gateway with respect to how JWTs are produced. Valid options are `jwt` and `ltpa`.  `jwt` is the default option. `ltpa` allows API ML to produce JWTs instead of the z/OSMF service. `jwt` is the default and recommended option.

 Customizes the behavior of the Gateway with respect to how JWTs are produced. Valid options are `jwt` and `ltpa`. `jwt` is the default and recommended option. `ltpa` allows API ML to produce JWTs instead of the z/OSMF service.  
 The two types are:
 - jwtAutoconfiguration: `jwt` (default)
  - Use this setting when you install z/OSMF on the same LPAR as the Zowe API Gateway. z/OSMF auto-registers with the API Mediation Layer's Discovery service. If z/OSMF is on a separate LPAR or does not register in Discovery service (which is common in cross-LPAR deployments), the Gateway startup fails and displays a message `z/OSMF service ibmzosmf is either not registered or not online yet` and the authentication returns a value of 401.
 - jwtAutoconfiguration: `ltpa`
  - Use this setting when z/OSMF is on a separate LPAR that does not register in the local Discovery service's instance, or when z/OSMF cannot be reached via service discovery. `LTPA` mode contacts z/OSMF directly over HTTP using the configured z/OSMF host and port. This is the required setting for cross-LPAR deployments with separate security data bases.
  :::note
  Do not use `ltpa` with hardware-accelerated ICSF keyrings.
  Also see apiml.security.auth.provider in the [Configure component gateway](/docs/appendix/zowe-yaml-configuration.md#configure-component-gateway) section for more information to configure component gateway.
  :::
- **apiml.security.authorization.endpoint.url**  
  Specifies the URL to the authorization endpoint. This endpoint informs the Gateway if a user has a particular permission on SAF profile, such as permission to the `APIML.SERVICES` profile of the `ZOWE` class.

- **apiml.security.personalAccessToken.enabled**  
  Specifies if Personal Access Tokens are enabled. The default value is `false`.  

- **apiml.security.forwardHeader.trustedProxies**  
  Specifies the IP address regular expression pattern used to identify trusted proxies from which `X-Forwarded-*` headers are accepted and forwarded. API ML gateways (including cloud gateways) in [Multitenancy Configuration](/user-guide/api-mediation/api-mediation-multi-tenancy) are trusted by default. For example: to trust all proxies from range 10.10.10.0-10.10.10.255, use `10\.10\.10\..*`. This parameter applies to Zowe version 3.3.0 and later versions.  
  :::note
  In single-service mode, this setting is not yet mapped.
  :::

- **apiml.security.useInternalMapper**  
  This property is a global feature toggle. Set the value to `true` to enable the Internal Mapper. The default value is `true`.

- **apiml.security.oidc.enabled**  
  Specifies the global feature toggle. Set the value to `true` to enable OIDC authentication functionality.

- **apiml.security.oidc.registry**  
  Specifies the SAF registry used to group identities recognized as having an OIDC identity mapping. The registry name is the string used during the creation of the mapping between distributed and mainframe user identities. For more information, see [ESM configuration prerequisites](../extend/extend-apiml/api-mediation-oidc-authentication.md#esm-configuration-prerequisites).

- **apiml.security.oidc.jwks.uri**  
  Specifies the URI obtained from the authorization server's metadata where the Gateway queries for the JWK used to sign and verify the access tokens. A valid value is any valid URI. Starting from Zowe version 3.4.0 and later versions, this parameter will support one or more URIs (comma-separated). Providing a list of JWK URIs allows Gateway to support multiple OIDC providers at the same time.

- **apiml.security.oidc.jwks.refreshInternalHours**  
  Specifies the frequency in hours to refresh the JWK keys from the OIDC provider. Defaults to one hour.

- **apiml.security.oidc.identityMapperUser**  
  (Optional) If the userId is different from the default Zowe runtime userId (`ZWESVUSR`), specify the `identityMapperUser` userId to configure API ML access to the external user identity mapper.

- **apiml.security.oidc.userIdField**  
  Specifies the name of the field from the OIDC token with the value that is used for user mapping in SAF. Supports also nested objects via a dot-separated list. When the field contains multiple values, all values are used as distributed identifiers for mapping. Each value for mapping is evaluated sequentially and the first successfully mapped user is used. This parameter is used to specify, for example, a custom field with email or LDAP groups for user mapping. This parameter applies to Zowe version 3.4.0 and later versions.  
  **Default:** `sub`

:::note

User authorization is required to use the `IRR.RUSERMAP` resource within the `FACILITY` class. The default value is `ZWESVUSR`. Permissions are set up during installation with the `ZWESECUR` JCL or workflow. To authenticate to the mapping API, a JWT is sent with the request. The token represents the user that is configured with this property.

:::

- **apiml.security.oidc.identityMapperUrl**  
 Specifies the URL where the Gateway can query the mapping of the distributed user ID to the mainframe user ID. 
  This property informs the Gateway about the location of this API. Starting with Zowe v3, if you leave this parameter blank or do not configure it, the system automatically routes requests to the Zowe API Mediation Layer (API ML) internal mapper. Note that if you are using Zowe release 2.14 or a later version, we recommend you use the [internal API ML mapper](../user-guide/api-mediation/configuration-client-certificates.md#configure-the-internal-api-ml-mapper). To provide your own API to perform the mapping, it is necessary to customize this value.

  The following URL is the default value for Zowe and ZSS:  
    ```
    https://${ZWE_haInstance_hostname}:${ZWE_components_gateway_port}/zss/api/v1/certificate/dn
    ```
- **apiml.security.ssl.verifySslCertificatesOfServices**  
 Specifies if API ML is used to verify certificates of services in strict mode. Setting to `true` enables `strict` mode where API ML validates if the certificate is trusted in the truststore, and also if the certificate Common Name or Subject Alternate Name (SAN) matches the service hostname.

- **apiml.security.ssl.nonStrictVerifySslCertificatesOfServices**  
 Specifies if API ML is used to verify certificates of services in non-strict mode. Setting the value to `true` enables the `non-strict` mode where API ML validates if the certificate is trusted in the truststore, but ignores the certificate Common Name or Subject Alternate Name (SAN) check. Zowe ignores this configuration when `strict` mode is enabled with `apiml.security.ssl.verifySslCertificatesOfServices`.

- **apiml.service.corsEnabled**  
 Specifies if CORS are enabled in the API Gateway for Gateway routes `gateway/**`. Set to `true` to enable CORS.
- **apiml.service.corsDefaultAllowedOrigins**  
  Specifies the default origins accepted by the Gateway during CORS handling when a per-service configuration is not specified  
  **Default:** `https://${hostname}:${port}`
- **apiml.service.corsDefaultAllowedHeaders**  
  Specifies the default HTTP headers allowed by the Gateway during a CORS request across all services when not explicitly overridden.
  **Default:** `*`
- **apiml.service.corsAllowedMethods**  
  Specifies the default HTTP methods allowed by the Gateway when accessing services via CORS if no per-service methods are explicitly specified.  
  **Default:** `GET,HEAD,POST,PATCH,DELETE,PUT,OPTIONS`   
- **server.maxConnectionsPerRoute**  
  Specifies the maximum connections for each service.

- **server.maxTotalConnections**  
  Specifies the total connections for all services registered under API Mediation Layer.

- **server.ssl.enabled**  
  Specifies if TLS is used

- **server.webSocket.maxIdleTimeout**  
  This timeout handles how long the Websocket connection remains open if there is no communication happening over the open connection. The default is one hour (3600000 milliseconds).

- **server.webSocket.connectTimeout**  
  This timeout limits how long the API Gateway waits until it drops connection if the Gateway cannot reach the target server. The default is 45 seconds (45000 milliseconds). 

- **server.webSocket.asyncWriteTimeout**  
  This timeout handles how long before the server fails with an unsuccessful response when trying to write a message to the Websocket connection. The default is 60 seconds (60000 milliseconds).

- **server.webSocket.requestBufferSize**  
  This property handles the maximum request size allowed in the WebSocket handshake requests. The default is 24576 bytes in multi-service deployments and 8192 bytes in single-service deployments.

:::note 
WebSocket timeout settings are not yet mapped in all deployment modes.
:::

#### Configure component discovery

These configurations can be applied to the `components.discovery` section:

- **port**  
 Specifies the port which discovery is to be started on. This value may be a valid port number or an offset from the Gateway component's port. To define an offset enter `"+{offset}"` or `"-{offset}"` as a string. The offset must start with `+` or `-`.
- **debug**  
Specifies whether standard debug logging is enabled for the Discovery component. Set to `true` to enable verbose internal logging without enabling modification capabilities.
- **apiml.health.protected**  
  Specifies if the health check endpoint is accessible with or without authentication. 
  The default value is `true`.

- **apiml.security.ssl.verifySslCertificatesOfServices**  
 Specifies if API ML is to verify certificates of services in `strict` mode. Set to `true` to enable `strict` mode where API ML validates both trust in the certificate in the truststore, and also if the certificate Common Name or Subject Alternate Name (SAN) matches the service hostname.

- **apiml.security.ssl.nonStrictVerifySslCertificatesOfServices**  
 Specifies if API ML is to verify certificates of services in `non-strict` mode. Set to `true` to enable the `non-strict` mode where API ML validates if the certificate is trusted in the truststore, but ignores the certificate Common Name or Subject Alternate Name (SAN) check. Zowe ignores this configuration if `strict` mode is enabled with `apiml.security.ssl.verifySslCertificatesOfServices`. 

- **apiml.server.maxTotalConnections**  
 Specifies the total number of connections for all services registered under API Mediation Layer.

- **apiml.discovery.serviceIdPrefixReplacer**   
 Modifies the service ID of a service instance before it registers to API Mediation Layer.
 Use this parameter to ensure compatibility of services that use a non-conformant organization prefix with v2, based on Zowe v2 conformance.

- **server.ssl.enabled**  
 Specifies if TLS is used. The default value is `true`. 

#### Configure component api-catalog

The following configurations can be used under the `components.api-catalog` section:

- **port**  
 Specifies the port which API Catalog is to be started on.

- **debug**  
Specifies whether standard debug logging is enabled for the API Catalog component. Set to `true` to enable verbose internal logging without enabling modification capabilities.
- **apiml.health.protected**  
  Specifies if the health check endpoint is accessible with or without authentication. The default value is `true`.

- **apiml.security.authorization.provider**  
  Specifies the provider used for the SAF resource check.

- **apiml.security.authorization.endpoint.url**  
  Specifies the base path of endpoint's URL (`{base path}/{userId}/{class}/{entity}/{level}`). 

- **apiml.catalog.customStyle.logo**  
  Specifies the location of the logo that replaces the default Zowe logo in the API Catalog header. Supported image formats are: `svg`, `png` and `jpg/jpeg`.

- **apiml.catalog.customStyle.fontFamily**  
  Specifies the font family to use across the API Catalog.

- **apiml.catalog.customStyle.backgroundColor**  
  Specifies the HTML color of the main background across the API Catalog.

- **apiml.catalog.customStyle.titlesColor**  
  Specifies the title color.

- **apiml.catalog.customStyle.headerColor**  
  Specifies the HTML color of the header element in the API Catalog home page.

- **apiml.catalog.customStyle.textColor**  
  Specifies the HTML color of the main text across the API Catalog.

- **apiml.catalog.customStyle.docLink**  
  Specifies a custom link to be displayed in the header. Use this property to refer to applicable documentation. The format is `<link_name>|<link_url>`.  

#### Configure component Caching Service

These configurations can be used under the `components.caching-service` section:

- **port**  
  Specifies the port which Caching Service should be started on. This may be defined as a valid port number or as an offset from the Gateway component's port. To define an offset enter `"+{offset}"` or `"-{offset}"` as a string. The offset must start with `+` or `-`.

- **debug**  
  Specifies if debug mode is enabled for the Caching Service.

- **apiml.security.ssl.verifySslCertificatesOfServices**  
  Specifies if API ML is to verify certificates of services in strict mode. Set to `false` to disable `strict` mode where API ML validates both if the certificate is trusted in a truststore, and also if the certificate Common Name or Subject Alternative Names (SANs) match the service hostname.

  :::note
  This configuration value is used only for onboarding and has no impact when Redis or Infinispan storage is used.
  :::

- **apiml.security.ssl.nonStrictVerifySslCertificatesOfServices**  
  Specifies if API ML is to verify certificates of services in non-strict mode. Set to `true` to enable `non-strict` mode where API ML validates if the certificate is trusted in truststore, but ignores the certificate Common Name or Subject Alternate Name (SAN) check. Zowe ignores this configuration if strict mode is disabled with `apiml.security.ssl.verifySslCertificatesOfServices`.

  :::note
  This configuration value is used only for onboarding and has no impact when Redis or Infinispan storage is used.
  :::

- **storage.mode**  
  Sets the storage type used to persist data in the Caching Service. The valid values are `VSAM`, `inMemory`, `redis`, and `infinispan`.

  In single-service deployment mode, the API ML startup script falls back to `infinispan` when no value is supplied. In multi-service deployment mode, the startup script and schema fall back to `inMemory` when no value is supplied. In an installed Zowe configuration, the launcher `defaults.yaml` selects `infinispan`.

  :::note Notes
  * **Single-service deployment mode:** Only `infinispan` is supported. Any other value, such as `VSAM`, fails startup validation.

  * **Multi-service deployment mode:** The `inMemory`, `redis`, `VSAM`, and `infinispan` modes are available. The `VSAM` mode is deprecated but remains functional, and the Caching Service logs a deprecation warning when it is selected.
  :::

- **storage.size**  
  Specifies the number of records before eviction strategies start evicting.

  :::note
  This property is used only when `storage.mode` is set to `VSAM` or `inMemory`. Note that `VSAM` is deprecated.
  :::

- **storage.evictionStrategy**  
  Specifies the eviction strategy to be used when the maximum storage capacity has been reached. The valid values are `reject` and `removeOldest`.

  :::note
  This property is used only when `storage.mode` is set to `VSAM` or `inMemory`. Note that `VSAM` is deprecated.
  :::


##### VSAM specific configuration (deprecated)

- **storage.vsam.name**  
  Specifies the data set name of the Caching service VSAM data set.

  :::note
  The VSAM key length, record length, and encoding settings are not mapped from `zowe.yaml` by the Caching Service startup scripts.
  :::

##### Infinispan specific configuration

- **storage.infinispan.initialHosts**  
  This property specifies the list of cluster nodes (members). The value should be a list of all the members separated by commas. The format is `${haInstance.hostname}[${components.caching-service.storage.infinispan.jgroups.port}]`. 
- **storage.infinispan.persistence.dataLocation**  
  (Legacy migration input) The path where the Caching Service kept the data files of the Infinispan Soft-Index Cache Store. The `dataLocation` value is not a freely configurable storage location. Only the standalone Caching Service startup script performs the legacy migration. The single-service API ML startup script does not use the `dataLocation` value.
  <!-- AI-INFERENCE (not in issue #5216): the migration scope is derived from api-layer caching-service-package start.sh (migration step present) and apiml-package start.sh (no migration step or persistence mapping found). -->
  For more information, see the [Soft-Index File Store](https://infinispan.org/blog/2014/10/31/soft-index-file-store).

  :::note
  Beginning with Zowe version 2.18.4, the attribute `storage.infinispan.persistence.dataLocation` is no longer used. If you migrate to v2.18.4 or a later version, leaving this configuration results in data migration to `<workspace>/caching-service/<HA instance ID>/data`. For non-HA environments, `localhost` is used as the `<HA instance ID>`.
  :::

- **storage.infinispan.persistence.indexLocation**  
  (Legacy migration input) The path where the Caching Service kept the index data of the Infinispan Soft-Index Cache Store. The `indexLocation` value is not a freely configurable storage location. Only the standalone Caching Service startup script performs the legacy migration. The single-service API ML startup script does not use the `indexLocation` value.
  <!-- AI-INFERENCE (not in issue #5216): same derivation as the dataLocation entry. -->
  For more information, see the [Soft-Index File Store](https://infinispan.org/blog/2014/10/31/soft-index-file-store).

  :::note
  Beginning with version 2.18.4, the value for `storage.infinispan.persistence.indexLocation` is no longer used. If you migrate to v2.18.4 or a later version, leaving this configuration results in data migration to `<workspace>/caching-service/<HA instance ID>/index`. For non-HA environments, `localhost` is used as the `<HA instance ID>`.
  :::
- **storage.infinispan.jgroups.port**  
  Specifies the port number used by Infinispan to synchronize data among Caching Service instances.

- **storage.infinispan.jgroups.host**  
  The default value is derived from the Zowe hostname, which Infinispan uses to synchronize data among caching service instances.

- **storage.infinispan.jgroups.keyExchange.port**  
  The port number used by Infinispan to perform a secure handshake between Caching Service instances. This key exchange allows a new instance to securely receive the master encryption key from the existing cluster, ensuring all instances can encrypt and decrypt shared data consistently.  
  **Default:** `7601`.

  :::note
  The AT-TLS stack does not include the separate `SSL_KEY_EXCHANGE` protocol or socket.
  :::

- **storage.infinispan.useVirtualThreads**  
  Specifies the enablement of the Infinispan virtual threads feature available from Java 21+.  
  **Default:** `false`.

    :::note
    We recommend the enablement of the virtual threads feature only on non-z/OS platforms. On z/OS, virtual threads cause JGroups cluster communication to stall, when running in High Availability (HA) mode, due to thread pinning. For more information, see [Infinispan configuration](../extend/extend-apiml/api-mediation-infinispan.md) in _Using Infinispan as a storage solution through the Caching service_.
    :::

##### Redis specific configuration

:::note
Redis storage applies only to supported multi-service deployments. The Caching Service startup scripts do not currently map the `storage.redis.*` properties from `zowe.yaml`.
:::

- **storage.redis.masterNodeUri**  
 Specifies the URI used to connect to the Redis master instance in the form `username:password@host:port`.

- **storage.redis.timeout**  
 Specifies the timeout second to Redis. Defaults to 60 seconds.

- **storage.redis.sentinel.masterInstance**  
 Specifies the Redis master instance ID used by the Redis Sentinel instances.
- **storage.redis.sentinel.nodes**  
 Specifies the array of URIs used to connect to a Redis Sentinel instances in the form `username:password@host:port`.

- **storage.redis.ssl.enabled**  
 Specifies the boolean flag indicating if Redis is being used with SSL/TLS support. Defaults to `true`.

- **storage.redis.ssl.keystore**  
 Specifies the keystore file used to store the private key. 

- **storage.redis.ssl.keystorePassword**  
 Specifies the password used to unlock the keystore.

- **storage.redis.ssl.truststore**  
 Specifies the truststore file used to keep other parties public keys and certificates.

- **storage.redis.ssl.truststorePassword**  
 Specifies the password used to unlock the truststore.

#### Configure component apiml 

The following configurations can be used under the `components.apiml` section to configure properties that apply exclusively to single-service API Mediation Layer deployment:

- **telemetry.enabled**  
Specifies whether OpenTelemetry data collection and exporting is active for the API Mediation Layer (API ML).

- **telemetry.exporter.endpoint**  
Specifies the URL endpoint of your OpenTelemetry collector where the metrics/traces will be sent.

- **telemetry.exporter.protocol**  
Specifies the transport protocol used to send data to the collector.  
**Default:** `http/protobuf` 

- **telemetry.service.name**  
Specifies the logical name identifying this service in your telemetry backend.

- **telemetry.service.namespace**  
Specifies the namespace or environment boundary for the service.

- **telemetry.attributes.deployment.environment.name**  
Specifies the deployment environment name (for example, `production` or `test`).

- **telemetry.attributes.zos.sysplex.name**  
Specifies the z/OS Sysplex where Zowe is running.

- **telemetry.attributes.zos.smf.id**  
Specifies the System Management Facilities (SMF) ID of the z/OS system.

- **telemetry.attributes.mainframe.lpar.name**  
Specifies the mainframe Logical Partition (LPAR) name. 

#### Configure component app-server

The following configurations can be used under the `components.app-server` section:

- **port**
Specifies the port which App Server is to be started on. This value must be defined as a valid port number.

#### Configure component zss

The following configurations can be used under the `components.zss` section:

- **port**
Specifies the port which ZSS is to be started on. This value must be defined as a valid port number.

:::note
Set system SSL environment variables (`GSK_TRACE`, `GSK_TRACE_FILE`, `GSK_PROBE_FILE`) in the `STDENV DD` of the `ZWESLSTC JCL` procedure, not in `zowe.yaml`, because `configmgr` prefixes all variables in `components.<name>.environment` with `ZWE_` before passing them to the component.
:::

#### Configure external extension

You can define a `components.<extension-id>` section and use common component configuration entries.

For example, enable `my-extension`:

```yaml
components:
  # for extensions, you can add your definition like this
  my-extension:
    enabled: true
```

### YAML configurations - haInstances

All Zowe high availability instances should have a dedicated section under the `haInstances` high-level configuration.

In this section, _ha-instance_ represents any Zowe high availability instance ID.

:::note

Each _ha-instance_ must be unique. The identification of an _ha-instance_ is based on the name in lowercase format.

:::

For all high availability instances, these are the common definitions.

- **haInstances._ha-instance_.hostname**  
 Specifies the host name where you want to start this instance. This value could be the host name of one LPAR in your Sysplex.

- **haInstances._ha-instance_.sysname**  
 Specifies the system name of the LPAR where the instance is running. Zowe uses the `ROUTE` command to send JES2 start or stop command to this HA instance.

- **haInstances._ha-instance_.components._component_**  
 This optional settings allows you to override component configurations for this high availability instance. See [Configuration override - defaults.yaml](#configuration-override---defaultsyaml) for more details.

### Auto-generated environment variables

Each line of Zowe YAML configuration has a matching environment variable during runtime. This variable is converted based on a pre-defined pattern:

- All configurations under `zowe`, `components`, `haInstances` are converted to a variable with the name with the following conditions:
  * prefixed with `ZWE_`
  * any non-alphabetic-numeric characters are converted to underscore (`_`)
  * no double underscores (`__`)
- Calculated configurations of `haInstance`, which is a portion of `haInstances.<current-ha-instance>` are converted the same way.
- Calculated configurations of `configs`, which is a portion of `haInstances.<current-ha-instance>.components.<current-component>` are converted the same way.
- All other configuration entries are converted to a variable with a name with the following conditions:
  * all upper cases
  * any non-alphabetic-numeric characters are converted to underscore (`_`)
  * no double underscores (`__`)

**Examples:**

- `ZWE_zowe_runtimeDirectory` is the parent directory where the `zwe` server command is located.
- `ZWE_zowe_workspaceDirectory` is the path of the user customized workspace directory.
- `ZWE_zowe_setup_dataset_prefix` is the high-level qualifier where Zowe MVS data sets are installed.
- `ZWE_zowe_setup_dataset_parmlib` is the data set configured to store customized version of parameter library members.
- `ZWE_zowe_setup_dataset_authPluginLib` is the data set configured to store APF authorized ZIS plug-ins load library.
- `ZWE_zowe_setup_security_users_zowe` is the name of Zowe runtime user.
- `ZWE_configs_port` is your component port number you can use in your start script. It points to the value of `haInstances.<current-ha-instance>.components.<your-component>.port`, or fall back to `components.<my-component>.port`, or fall back to `configs.port` defined in your component manifest.

### Single-service and multi-service settings

The following table presents the deployment-mode, paths and precedence for single-service and multi-service settings.

| Setting                                               | Multi-service path                                                                          | Single-service path                                                                                                                             | Which setting takes precedence                                                                                                                                                                                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Global connection timeout (ms; default 60000)         | `components.gateway.apiml.connection.timeout`                                                 | `components.apiml.apiml.connection.timeout`                                                       | Single-service:  `components.gateway.apiml.connection.timeout` takes precedence over `components.apiml.apiml.connection.timeout`. |
| Trusted proxies                                       | `components.gateway.apiml.security.forwardHeader.trustedProxies`                              | Not mapped                                                                                                                                      | None                                                                                                                                                              |
| WebSocket timeouts (ms) and buffer (bytes)   | `components.gateway.server.webSocket` (`requestBufferSize` default 24576)                    | `components.apiml.server.webSocket` (`requestBufferSize` default 8192)                                 | Single-service: `components.gateway.*` takes precedence over `components.apiml.*`.                                                                                                                                                      |
| Additional registration (Federate the Gateway into other API ML instances)                               | `components.gateway.apiml.service.additionalRegistration`                                     | `components.apiml.apiml.service.additionalRegistration`                                                                                           | Read only from component-local `ZWE_configs_apiml_service_additionalRegistration_\*` variables (case-insensitive).                                                                                                              |
| Heap (MB; default init 32, max 512)                          | `components.gateway.heap.init` / `.max`                                                         | `components.apiml.heap.\*`                                                                                          | Single-service: `components.apiml.heap` takes precedence over `components.gateway.heap`.                                                                                                                                         |
| Logging level (default `info`)                          | `components.gateway.logging.level`                                                            | `components.apiml.logging.level`                                                                         | Single-service: `components.apiml` takes precedence. Legacy `debug: true` takes precedence over `logging.level`.                                                                                                                       |
| Certificates (keystore, truststore, passwords, alias) | <ul><li>`components.gateway.certificate.*` or `zowe.certificate.*`</li><li>`components.gateway.certificate.keystore.type` — PKCS12 for USS files; JCEHYBRIDRACFKS, JCECCARACFKS, or JCERACFKS for z/OS keyrings.</li><li>`components.gateway.certificate.keystore.file` — path of the keystore; for keyrings `safkeyring://<owner>/<ring>` (for example: `safkeyring://ZWESVUSR/ZoweKeyring`)</li><li>`components.gateway.certificate.keystore.password` — keystore password</li><li>`components.gateway.certificate.keystore.alias` — cert alias, or the RACF certificate label connected to the keyring.</li><li>`components.gateway.certificate.truststore.type`</li><li>`components.gateway.certificate.truststore.file` — usually the same value as keystore.file for keyrings.</li><li>`components.gateway.certificate.truststore.password`</li></ul>                                | <ul><li>`components.apiml.certificate.*` or `zowe.certificate.*`</li><li>`components.apiml.certificate.keystore.type`</li><li>`components.apiml.certificate.keystore.file`</li><li>`components.apiml.certificate.keystore.password`</li><li>`components.apiml.certificate.keystore.alias`</li><li>`components.apiml.certificate.truststore.type`</li><li>`components.apiml.certificate.truststore.file`</li><li>`components.apiml.certificate.truststore.password`</li></ul>                                                                                       | Component value takes precedence over `zowe.certificate.*`; keystore/truststore type default to PKCS12.                                                                                                                                           |
| Certificate verification                              | `zowe.verifyCertificates`                                                                     | `zowe.verifyCertificates`                                                                                                                         | None. `STRICT` is the default. `NONSTRICT` and `DISABLED` are the other values.                                                                                                                       |
| TLS ciphers (server)                                  | `components.gateway.zowe.network.server.tls.ciphers` or `zowe.network.server.tls.ciphers`    | `components.apiml.zowe.network.server.tls.ciphers` | The first value set takes precedence, then the built-in default.                                                                                                                                                                              |
| SSL debug                                             | `components.gateway.sslDebug`                                                                 | `components.apiml.sslDebug`, then `components.gateway.sslDebug`, then `components.discovery.sslDebug`                                                 | The first value set takes precedence.                                                                                                                                                                                                         |

:::note
For Java Virtual Machine (JVM) path settings, multi-service deployments use `components.<component>.jvm.*` and single-service deployments use `components.apiml.jvm.*`. A key that starts with `D...` becomes `-D` (underscores to dots). and a key that starts with `XX_...` becomes `-XX:` (an empty or true value becomes `-XX:+<name>`, false becomes `-XX:-<name>`). Any other key is passed as `-<key><value>`, for example `Xss: 512k` becomes `-Xss512k`. `JAVA_OPTS` is not used by API ML.
:::

### Troubleshooting your YAML with the Red Hat VS Code extension

After you download the Red Hat VSCode extension for YAML, YAML validation for your files is turned on by default. Syntax mistakes are highlighted in red. To parse sensitive information, we highly recommend leaving the data gathering option disabled. To customize your settings, click the "Extensions" category in VS Code left-hand side workspace, scroll down to YAML Language Support by Red Hat, click the gear icon, and select "Extension Settings".
