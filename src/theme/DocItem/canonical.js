/**
 * Resolve the canonical URL for a docs page.
 *
 * Historical versions must not compete with `/stable` in search results, so
 * their canonical link points at the equivalent page in the current version.
 * See zowe/docs-site#5281 and #3527.
 */
export function getCanonicalUrl({
  siteUrl,
  permalink,
  isCurrentVersion,
  latestDocPath,
  latestVersionMainDocPath,
  latestVersionPath,
}) {
  if (!permalink) {
    return undefined;
  }

  const baseUrl = siteUrl.replace(/\/$/, "");

  if (isCurrentVersion) {
    return `${baseUrl}${permalink}`;
  }

  const canonicalPath =
    latestDocPath ??
    latestVersionMainDocPath ??
    (latestVersionPath ? `${latestVersionPath.replace(/\/$/, "")}/` : undefined);

  return canonicalPath ? `${baseUrl}${canonicalPath}` : undefined;
}
