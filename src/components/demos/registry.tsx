import Velmora from "./velmora-skin/demo";
import EmberOak from "./ember-oak/demo";
import Northvale from "./northvale/demo";
import Axent from "./axent-audio/demo";
import Westhaven from "./westhaven-estates/demo";
import Forge from "./forge-athletics/demo";
import Aurevant from "./aurevant/demo";
import Clarity from "./clarityos/demo";

export const CONCEPT_DEMO_SLUGS = ["velmora-skin", "ember-oak", "northvale", "axent-audio", "westhaven-estates", "forge-athletics", "aurevant", "clarityos"] as const;

/** Renders the functional demo site of a concept brand, or null for an unknown slug. */
export function ConceptDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "velmora-skin":
      return <Velmora />;
    case "ember-oak":
      return <EmberOak />;
    case "northvale":
      return <Northvale />;
    case "axent-audio":
      return <Axent />;
    case "westhaven-estates":
      return <Westhaven />;
    case "forge-athletics":
      return <Forge />;
    case "aurevant":
      return <Aurevant />;
    case "clarityos":
      return <Clarity />;
    default:
      return null;
  }
}
