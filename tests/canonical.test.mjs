import test from "node:test";
import assert from "node:assert/strict";
import { getCanonicalUrl } from "../src/theme/DocItem/canonical.js";

const siteUrl = "https://docs.zowe.org/";
const stablePath = "/stable/getting-started/overview";
const oldPath = "/v3.5.x/getting-started/overview";

test("current version keeps its own canonical", () => {
  assert.equal(
    getCanonicalUrl({
      siteUrl,
      permalink: stablePath,
      isCurrentVersion: true,
    }),
    `https://docs.zowe.org${stablePath}`
  );
});

test("old version canonicalizes to the equivalent page in stable", () => {
  assert.equal(
    getCanonicalUrl({
      siteUrl,
      permalink: oldPath,
      isCurrentVersion: false,
      latestDocPath: stablePath,
      latestVersionMainDocPath: "/stable/getting-started/overview",
      latestVersionPath: "/stable",
    }),
    `https://docs.zowe.org${stablePath}`
  );
});

test("old version falls back to the stable main doc when its page is gone", () => {
  assert.equal(
    getCanonicalUrl({
      siteUrl,
      permalink: "/v3.5.x/removed-page",
      isCurrentVersion: false,
      latestDocPath: undefined,
      latestVersionMainDocPath: "/stable/getting-started/overview",
      latestVersionPath: "/stable",
    }),
    `https://docs.zowe.org${stablePath}`
  );
});

test("old version falls back to the stable version root as last resort", () => {
  assert.equal(
    getCanonicalUrl({
      siteUrl,
      permalink: oldPath,
      isCurrentVersion: false,
      latestVersionPath: "/stable/",
    }),
    "https://docs.zowe.org/stable/"
  );
});

test("missing permalink emits no canonical link", () => {
  assert.equal(
    getCanonicalUrl({ siteUrl, permalink: undefined, isCurrentVersion: false }),
    undefined
  );
});
