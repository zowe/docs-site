# Upgrade checklist

The Zowe server-side upgrade checklist helps you plan, track, and perform an upgrade from an earlier Zowe v3.x version to Zowe v3.6.

:::info Required roles: systems programmer, security administrator
:::

The upgrade checklist summarizes the required tasks for an upgrade in the order that you should perform them. The checklist includes a brief description of the tasks, with links to the comprehensive information required for the upgrade. The checklist also identifies the roles that are typically required to complete each task, which enables the pre-upgrade planning team (systems programmer, security administrator, and so on) to focus on the tasks for which they are responsible. Use the Status column to track your progress.

:::tip
Upgrading from one release to another requires a complete new installation into a new release environment. Therefore, you must repeat all installation, configuration, and maintenance tasks, plus upgrade-specific tasks, if applicable.
:::

:::note
This checklist applies to upgrades from Zowe v3.x to v3.6. If you are upgrading from Zowe v2, first upgrade to v2.18.x, and then follow the steps in [Upgrading from Zowe v2.18.x to v3.6](./upgrading-zowe-v3.md#upgrading-from-zowe-v218x-to-v36). For the complete procedure, see [Upgrading from Zowe Vx to Zowe V3.6](./upgrading-zowe-v3.md).
:::

:::warning Breaking changes in Zowe v3.6
Zowe v3.6 includes security changes that affect existing behavior: strict URL validation, authenticated actuator endpoints, and service registration validation against `zowe.network.allowedDomains`. Review these changes before you upgrade. See [Breaking Changes in Zowe V2 and Zowe V3](../appendix/security-breaking-changes.md).
:::

| Task | Description | Role | Time Estimate | Status |
|------|-------------|------|---------------|--------|
| [Preparing for installation](./upgrading-zowe-v3.md#prerequisites-for-zowe-v36) | <ul><li>Address all software, hardware, and security prerequisites: z/OSMF V2R5 or V3R1, Java 17 or 21, and Node.js 18, 20, 22, or 24.</li><li>Address [z/OSMF requirements](../user-guide/install-nodejs-zos.md#addressing-zosmf-requirements), if applicable.</li><li>Address [USS requirements](../user-guide/configure-uss.md).</li></ul> | Systems Programmer | 20 minutes | Complete, In-progress, or N/A. |
| Installing Zowe v3.6 | Create the product SMP/E and runtime environment (SMP/E data sets, target libraries, and distribution libraries). For the procedure, see [Installing Zowe via SMP/E](../user-guide/install-zowe-smpe.md). <br /><br />**Note:** To install with another method, see [Installing Overview](../user-guide/installing.md). | Systems Programmer | 75 minutes | Complete, In-progress, or N/A. |
| Installing maintenance | Download, receive, and apply all maintenance and the current SMP/E HOLDDATA to bring Zowe to current maintenance. Review any HOLD(ACTION) statements that the PTF contains. | Systems Programmer | 15 minutes | Complete, In-progress, or N/A. |
| [Deploying the runtime](./upgrading-zowe-v3.md#upgrading-the-runtime) | <ul><li>Copy the updated Zowe data sets and USS libraries to your runtime environment with `zwe init mvs --allow-overwrite`.</li><li>APF authorize the load libraries with `zwe init apfauth`, if the data set prefix or the names of the load libraries changed.</li><li>Refresh the PROCLIB members with `zwe init stc --allow-overwrite`, if required.</li></ul> | Systems Programmer | 15 minutes | Complete, In-progress, or N/A. |
| [Applying the Zowe v3.6 upgrade configuration changes](./upgrading-zowe-v3.md#preparing-your-current-zowe-instance) | <ul><li>Verify the Java and Node.js runtime levels.</li><li>Decide how to handle strict URL validation.</li><li>Add the hosts from which services register to `zowe.network.allowedDomains`.</li><li>Update monitoring probes for actuator endpoint authentication.</li><li>Set the Caching Service storage mode to Infinispan, if you use single-service deployment.</li><li>Review the optional properties and new defaults in Zowe v3.6.</li></ul> | Security Administrator<br />Systems Programmer | 60 minutes | Complete, In-progress, or N/A. |
| [Starting Zowe and resolving startup failures](./upgrading-zowe-v3.md#upgrading-the-runtime) | <ul><li>Review the automatic startup checks.</li><li>Start Zowe and check the startup log for messages at the `ERROR` level.</li><li>Correct any startup failures, and clear the Infinispan persistence data if the Caching Service fails to start.</li></ul> | Systems Programmer | 15 minutes | Complete, In-progress, or N/A. |
| [Verifying your upgrade](./upgrading-zowe-v3.md#verifying-the-upgrade) | <ul><li>Execute tasks to confirm access, service registration, and system stability.</li><li>Notify users that the new software is installed and ready for use.</li></ul> | Systems Programmer | 10 minutes | Complete, In-progress, or N/A. |
