---
sidebar_label: "Breaking changes in Zowe V2 and Zowe\u00A0V3"
---

# Breaking changes in Zowe V2 and Zowe V3

Some V2 and V3 Zowe releases include breaking changes. 

Normally, the Zowe community makes breaking changes only at major release boundaries, so you can upgrade to the latest minor or patch version of Zowe without disrupting a stable environment. To address security risks, we are making an exception to that practice in Zowe V2 and Zowe V3.

:::warning
This page discusses breaking changes made to address security risks in Zowe V2 and V3 minor and maintenance releases. For the changes introduced with the Zowe V3 major release, see [Important updates in Zowe V3](../whats-new/breaking-changes-v3.md).
:::

## Where to find information on breaking changes

Breaking changes were first introduced in the Zowe client 3.6.0 release in September 2026, and later Zowe V2 and Zowe V3 releases will include more breaking changes. Before you upgrade, review the [Zowe release notes](../whats-new/release-notes/release-notes-overview.md) for the release you are upgrading to. Breaking changes are marked with a **breaking change** label.

Releases with breaking changes include:

- [Zowe client 3.6.0](../whats-new/release-notes/v3_6_0-client.md)
- [Zowe server 3.6.0](../whats-new/release-notes/v3_6_0-server.md)
- Zowe client 3.7.0
- Zowe 2.18.7

## Why breaking changes are necessary

The Zowe community is responding to a growing number of new security reports produced with the help of frontier AI models. Those same models can also be used by capable attackers to find and exploit weaknesses.

For this reason, we have determined that keeping insecure behavior in place to avoid breaking changes would leave too many Zowe users at risk. Where a security fix requires a change in behavior, we will make that change even if the change is not backwards compatible with earlier versions of Zowe.

## Preparing to upgrade

To reduce the risk of disruption when you upgrade to a release that contains breaking changes:

1. **Read the release notes first.**  
Review every item marked with a **breaking change** label for the release you are upgrading to, and for any releases you are skipping. Each entry describes what changed and who is affected.
2. **Identify what applies to you.**  
Check whether you use the affected component, feature, or setting. Many breaking changes affect only specific configurations.
3. **Test in a non-production environment.**  
Upgrade a development or test system first, and run your usual scripts, automation, and integrations against the test system.
4. **Apply the new behavior where possible.**  
Update your configuration, scripts, or credentials as the release note describes.
5. **(Optional) Temporarily opt out of a change.**  
Where possible, a breaking change includes an opt-out feature flag or configuration setting that restores the prior behavior, so you can adopt changes in smaller steps. The release note for each change describes the opt-out, if an opt-out exists.

## Adapting to the change instead of opting out

We strongly recommend that you adapt to each breaking change rather than disable the change.

Opt-outs are a quick way to avoid disruption while you plan your adoption. Do not use opt-outs as long-term settings. An opt-out restores the behavior that the breaking change was designed to remove, and leaves your environment exposed to the risk that the change addresses.

If you use an opt-out, we recommend that you:

1. Record where and why the opt-out is set.
2. Plan the changes needed in your environment to adopt the new behavior.
3. Remove the opt-out as soon as your environment is ready.
