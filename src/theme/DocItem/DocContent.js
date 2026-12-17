import React from "react";
import Head from "@docusaurus/Head";
import MDXComponents from "../MDXComponents";
import { MDXProvider } from "@mdx-js/react";
import {
  useActivePlugin,
  useDoc,
  useDocVersionSuggestions,
  useDocsVersion,
  useVersions,
} from "@docusaurus/plugin-content-docs/client";
import { useTitleFormatter } from "@docusaurus/theme-common/internal";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import useBaseUrl from "@docusaurus/useBaseUrl";
import DocPaginator from "@theme/DocPaginator";
import DocVersionBanner from "@theme/DocVersionBanner";
import TOC from "@theme/TOC";
import clsx from "clsx";
import styles from "./styles.module.css";
import { getCanonicalUrl } from "./canonical";
import DocsInfo from "./DocsInfo";
import DocsRating from "./DocsRating";

export const DocContent = ({ Content, contentRef, readingTimeInWords }) => {
  const { siteConfig } = useDocusaurusContext();
  const { pluginId } = useActivePlugin({ failfast: true });
  const {
    metadata,
    frontMatter: {
      image: metaImage,
      keywords,
      hide_title: hideTitle,
      hide_table_of_contents: hideTableOfContents,
    },
    toc,
  } = useDoc();

  const { url: siteUrl } = siteConfig;
  const versionMetadata = useDocsVersion();
  const {
    description,
    title,
    permalink,
    editUrl,
    lastUpdatedAt,
    lastUpdatedBy,
    unversionedId,
  } = metadata;

  const versions = useVersions(pluginId);
  const { latestDocSuggestion, latestVersionSuggestion } =
    useDocVersionSuggestions(pluginId);
  const latestVersionMainDoc = latestVersionSuggestion?.docs?.find(
    (doc) => doc.id === latestVersionSuggestion.mainDocId
  );
  const canonicalUrl = getCanonicalUrl({
    siteUrl,
    permalink,
    isCurrentVersion: versionMetadata.isLast,
    latestDocPath: latestDocSuggestion?.path,
    latestVersionMainDocPath: latestVersionMainDoc?.path,
    latestVersionPath: latestVersionSuggestion?.path,
  });

  const showVersionBadge = versions.length > 1;
  const metaTitle = useTitleFormatter().format(title);
  const metaImageUrl = useBaseUrl(metaImage, {
    absolute: true,
  });

  return (
    <>
      <Head>
        <title>{metaTitle}</title>
        <meta property="og:title" content={metaTitle} />
        {description && <meta name="description" content={description} />}
        {description && (
          <meta property="og:description" content={description} />
        )}
        {keywords && keywords.length && (
          <meta name="keywords" content={keywords.join(",")} />
        )}
        {metaImage && <meta property="og:image" content={metaImageUrl} />}
        {metaImage && <meta name="twitter:image" content={metaImageUrl} />}
        {metaImage && (
          <meta name="twitter:image:alt" content={`Image for ${title}`} />
        )}
        {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
        {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
        {versionMetadata.noIndex && <meta name="robots" content="noindex" />}
      </Head>

      <div className="row">
        <div
          className={clsx("col", {
            [styles.docItemCol]: !hideTableOfContents,
          })}
        >
          <DocVersionBanner versionMetadata={versionMetadata} />
          <div className={styles.docItemContainer}>
            <article className="article-content">
              {showVersionBadge && (
                <div>
                  <span className="badge badge--secondary">
                    Version: {versionMetadata.label}
                  </span>
                </div>
              )}
              {!hideTitle && (
                <header>
                  <h1 className={styles.docTitle}>{title}</h1>
                </header>
              )}
              {(editUrl || lastUpdatedAt || lastUpdatedBy) && (
                <DocsInfo
                  editUrl={editUrl}
                  lastUpdatedAt={lastUpdatedAt}
                  lastUpdatedBy={lastUpdatedBy}
                  readingTimeInWords={readingTimeInWords}
                  title={title}
                />
              )}
              <MDXProvider components={MDXComponents}>
                <div className="markdown" ref={contentRef}>
                  <Content />
                </div>
              </MDXProvider>
            </article>

            <div className="margin-left--none margin-top--md text--center">
              <DocsRating label={unversionedId} />
            </div>
            <div className="margin-vert--lg">
              <DocPaginator previous={metadata.previous} next={metadata.next} />
            </div>
          </div>
        </div>
        {!hideTableOfContents && toc && (
          <div className="col col--3">
            <TOC toc={toc} />
          </div>
        )}
      </div>
    </>
  );
};
