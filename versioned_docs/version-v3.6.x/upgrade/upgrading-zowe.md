# Upgrading Zowe

Performing an upgrade of Zowe involves following a subset of the first-time installation steps documented within the [Zowe z/OS components installation checklist](../user-guide/zos-components-installation-checklist.md) and updating your active Zowe YAML configuration file. 

:::info Required roles: system administrator, system programmer
:::

:::tip Tips
* To plan and track an upgrade from an earlier v3.x version to Zowe v3.6, see the [Zowe server-side upgrade checklist](./zowe-server-side-upgrading-checklist.md).

* If you are running Zowe in high availability (HA) mode, it is possible to perform a zero-downtime upgrade by routing traffic to a newly upgraded instance before shutting down the old instance. For more information, see [Upgrading Zowe in HA for zero downtime](./upgrade-zowe-no-downtime.md).

* If you need to revert an upgrade later, follow the recovery procedure in [Downgrading to a previous Zowe version](./downgrade-to-a-previous-zowe-version.md).
:::

## Installation and configuration tasks 

An upgrade does not repeat the full installation and initial setup. Upgrade the Zowe runtime using the same method that you used to install it: apply the PTFs if you installed with SMP/E, or install the new build over your existing runtime if you installed from the convenience build (PAX file). Then complete only the configuration tasks that apply to your upgrade, as described in the following sections.

Unless otherwise noted by an announcement or SMP/E HOLD statement, you do not need to update certificates, instance data sets, networking, or security rules during an upgrade. Using [Configuring Zowe via JCL](../user-guide/configuring-zowe-via-jcl.md) as an example, you can skip the following configuration steps:

* **Instance Data sets**  
You do not need to recreate your existing data sets. If you upgrade with the convenience build (PAX file), `zwe init mvs --allow-overwrite` updates the contents of your custom data sets, as described in [JCL configuration steps for upgrades](#jcl-configuration-steps-for-upgrades).

* **Security Rules (SAF)**  
Existing permissions remain valid. You can skip re-running security initialization jobs (like `ZWESECUR`, `ZWEIRAC`, or `zwe init security`).

* **Certificates**  
Existing keyrings and keystores do not need to be changed, allowing you to skip keyring tasks and `zwe init certificate`. If you upgrade from Zowe v2 or v1, the keyring `keystore` and `truststore` passwords must be the literal value `password`. See [Configuration changes in Zowe v3](./upgrading-zowe-v3.md#configuration-changes-in-zowe-v3). If you re-run `zwe init certificate` with a keystore in Zowe v3.6, the command generates a random password when the default password is left unchanged.

* **Networking**  
Unless you are explicitly adding or removing servers, network changes are unnecessary. If you upgrade from Zowe v2 or v1, the `zaas` component is added, and the `metrics-service`, `jobs-api`, `files-api`, and `cloud-gateway` components are removed. See [System and Security Changes from Zowe v2 and v1](./upgrading-zowe-v3.md#system-and-security-changes-from-zowe-v2-and-v1).

### JCL configuration steps for upgrades

The following steps apply to an upgrade only under the conditions that each row states.

| Task | Description | Sample JCL | `zwe` Command |
| :--- | :--- | :--- | :--- |
| **Copy new content to your custom data sets** | **When to run:** Run this step when you upgrade with the convenience build (PAX file). If you upgrade with SMP/E, applying the PTF updates the runtime.<br /><br />**Purpose:** Zowe runs from your custom data sets, so the new load modules and sample members must be copied from the `SZWEAUTH` and `SZWESAMP` data sets. If you skip this step, Zowe continues to run the previous load modules.<br /><br />**Action:** Run `zwe init mvs`. Because the custom data sets already exist, specify `--allow-overwrite`. Back up any members that you customized first, such as `ZWESIP00` in `<prefix>.CUST.PARMLIB` and the members in `<prefix>.CUST.JCLLIB`. | Not applicable. Use the `zwe` command. | `zwe init mvs --allow-overwrite` |
| **APF Authorize Privileged Content** | **When to run:** Run this step only if you changed the data set prefix or the names of the Zowe load libraries. Data sets that are already APF authorized remain authorized after an upgrade.<br /><br />**Purpose:** Zowe contains one privileged component, ZIS, which enables the security model by which the majority of Zowe is unprivileged and in key 8. The load library for the ZIS component and its extension library must be set APF authorized and run in key 4 to use ZIS and components that depend upon it.<br /><br />**Action:**<br />1. APF authorize the data sets defined at `zowe.setup.dataset.authLoadlib` and `zowe.setup.dataset.authPluginLib`.<br />2. Define PPT entries for the members `ZWESIS01` and `ZWESAUX` as Key 4, NOSWAP in the `SCHEDxx` member of the system PARMLIB. | [ZWEIAPF](https://github.com/zowe/zowe-install-packaging/tree/v3.x/master/files/SZWESAMP/ZWEIAPF)  | `zwe init apfauth`  |
| **Copy STC JCL to PROCLIB** | **When to run:** Run this step only if the new build changes the started task JCL, or if you changed a setting that the members contain, such as the data set prefix, `authLoadlib`, `authPluginLib`, the ZIS member suffix, or the cross-memory server name. Because the members already exist, specify `--allow-overwrite`, and back up any members that you customized first.<br /><br />**Purpose**: `ZWESLSTC` is the job for running Zowe's webservers, and `ZWESISTC` is for running the APF authorized cross-memory server. The `ZWESASTC` job is started by `ZWESISTC` on an as-needed basis.<br /><br />**Action**: Copy the members `ZWESLSTC`, `ZWESISTC`, and `ZWESASTC` into your desired PROCLIB. If the job names are customized, also modify the YAML values of them in `zowe.setup.security.stcs`. | [ZWEISTC](https://github.com/zowe/zowe-install-packaging/tree/v3.x/master/files/SZWESAMP/ZWEISTC)  | `zwe init stc --allow-overwrite`  |



## Reviewing YAML configuration changes

Zowe has default YAML properties that can change from version to version. It is recommended to always review the configuration files to check for changes that you might wish to apply to your own Zowe YAML.

* **`defaults.yaml`**  
This file is not meant to be edited, but you can observe changes and apply overrides within your Zowe YAML as desired.

* **`example-zowe.yaml`**  
This file is often used to create your Zowe YAML during first-time installations. This file also changes from version to version, but is not used directly by Zowe. If you do not take the changes from within the `example-zowe.yaml`, you might miss out on new features and behaviors.

### Comparing configuration files via GitHub

If you have two versions of Zowe, you can compare the `zowe-install-packaging` repository changes using the GitHub compare tool :

`https://github.com/zowe/zowe-install-packaging/compare/{from-version}...{to-version}`

*Example (Comparing v3.3.0 to v3.4.0):*
[https://github.com/zowe/zowe-install-packaging/compare/v3.3.0...v3.4.0](https://github.com/zowe/zowe-install-packaging/compare/v3.3.0...v3.4.0)

On that web page, you can search for `example-zowe.yaml` and `defaults.yaml` to see their changes.

## Version-Specific upgrade procedures

Zowe v3.6 introduces security patches and breaking changes that affect upgrades from any earlier version. Select the procedure that matches your current version.

:::warning Important Note on Extension Compatibility
Any extensions or products built upon Zowe v1 are unlikely to work in v2 or v3 without upgrading such extensions or products. Refer to your product documentation on actions to take, and ensure you have obtained v2/v3 compatible versions of your third-party extensions from their vendors before proceeding with a clean installation.
:::

### Upgrading to Zowe v3.6 from all 3.x versions

Upgrading to Zowe v3.6 from any earlier v3.x version is a minor-version upgrade that follows the standard upgrade flow described in this article. Zowe v3.6 introduces breaking changes that you must address before you restart Zowe.

The complete procedure for upgrading from Zowe v3.5 (or an earlier v3.x version) to v3.6 is in a single expandable section of the upgrade guide. It covers runtime levels, strict URL validation, new and changed YAML properties, actuator endpoint authentication, and certificate and HA notes. See [Upgrading from Zowe Vx to Zowe V3.6](./upgrading-zowe-v3.md#preparing-your-current-zowe-instance).

To plan and track the upgrade, use the [Zowe server-side upgrade checklist](./zowe-server-side-upgrading-checklist.md). The checklist summarizes the required tasks in order, with time estimates and links to the detailed steps. It focuses on upgrading with SMP/E and includes the alternative procedure for the convenience build (PAX file).

### Upgrading from Zowe v2 or v1

* **[Upgrading from Zowe Vx to Zowe V3.6](./upgrading-zowe-v3.md)**  
Follow this procedure to upgrade from Zowe v2 to Zowe v3.6. This is a major-version upgrade that covers prerequisites, configuration changes, and breaking changes.

   :::caution Important
   If you are currently running on an earlier v2 version of Zowe, before upgrading to Zowe v3.x, first upgrade to Zowe v2.18.x.
   :::

* **Upgrading from Zowe v1**  
There is no clear upgrade path from Zowe v1 to v2 or v3. Perform a clean installation of Zowe v3.6. If you use v1.27 or a later version of Zowe v1, you can retain your keyring or keystore. For details, see [Upgrading from Zowe Vx to Zowe V3.6](./upgrading-zowe-v3.md#preparing-your-current-zowe-instance). To update extensions that were built for Zowe v1, see [Upgrading from Zowe V1 to Zowe V2](./upgrade-zowe-v2.md), which maps component manifests, lifecycle scripts, and environment variables to Zowe v2.
