// Opens any collapsed <details> sections that contain the element targeted by
// the URL hash, so that links to steps inside collapsible sections (for
// example, the SMP/E and convenience build procedures in the upgrade guide)
// scroll to the targeted step.
import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment";

function openAncestorDetails(hash) {
  if (!hash || hash.length < 2) return;
  let id = hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch (e) {
    // Use the raw value if it cannot be decoded.
  }
  const target = document.getElementById(id);
  if (!target) return;

  // Collect enclosing <details> elements, outermost first.
  const ancestors = [];
  for (let d = target.closest("details"); d; ) {
    ancestors.unshift(d);
    d = d.parentElement ? d.parentElement.closest("details") : null;
  }

  let opened = false;
  ancestors.forEach((d) => {
    if (d.open) return;
    const summary = d.querySelector(":scope > summary");
    if (summary) {
      // The Docusaurus Details component toggles through its summary click
      // handler, which also updates its internal collapsed state.
      summary.click();
    } else {
      d.open = true;
    }
    opened = true;
  });

  if (opened) {
    // Wait for the expand animation before scrolling to the target.
    setTimeout(() => target.scrollIntoView(), 350);
  }
}

// Runs after the route renders, which covers the initial page load and
// hash-only navigation within the same page.
export function onRouteDidUpdate({ location }) {
  if (!ExecutionEnvironment.canUseDOM) return;
  if (location && location.hash) {
    setTimeout(() => openAncestorDetails(location.hash), 0);
  }
}
