// Converts the web app's SVG icons to react-native-svg. Edit icons in voyageurs-fe, then run `pnpm sync-fe`.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const FE = new URL("../../voyageurs-fe/src/components/ui/icons/", import.meta.url);
const APP = new URL("../src/components/ui/icons/", import.meta.url);
// SVG animation tags don't run in react-native-svg; use ActivityIndicator for spinners.
const SKIP = new Set(["spinner.tsx"]);

const TAGS = {
  svg: "Svg",
  path: "Path",
  g: "G",
  circle: "Circle",
  rect: "Rect",
  defs: "Defs",
  clipPath: "ClipPath",
  div: "View",
};
// Path comes from ./svg so it can take className.
const SVG_PRIMITIVES = ["G", "Circle", "Rect", "Defs", "ClipPath"];

const renameTags = (source) =>
  Object.entries(TAGS).reduce(
    (code, [web, native]) => code.replace(new RegExp(`<(/?)${web}(?=[\\s>/])`, "g"), `<$1${native}`),
    source,
  );

/** Drops SVGProps from the react import, and the import itself when nothing else is left. */
const dropSvgPropsImport = (source) =>
  source.replace(/^import (type )?\{([^}]*)\} from "react";\n/m, (_, typeOnly = "", names) => {
    const kept = names.split(",").map((name) => name.trim()).filter((name) => name && name !== "SVGProps");
    return kept.length ? `import ${typeOnly}{ ${kept.join(", ")} } from "react";\n` : "";
  });

export const convertIcon = (source) => {
  const body = dropSvgPropsImport(renameTags(source))
    .replace(/\s*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "")
    // RN has no em unit; 16 is the web's default font size.
    .replace(/"1em"/g, '"16"')
    .replace(/SVGProps<SVGSVGElement>/g, "IconProps");
  const primitives = SVG_PRIMITIVES.filter((name) => body.includes(`<${name}`));
  const imports = [
    primitives.length && `import { ${primitives.join(", ")} } from "react-native-svg";`,
    body.includes("<View") && `import { View } from "react-native";`,
    `import { ${[body.includes("IconProps") && "type IconProps", body.includes("<Path") && "Path", "Svg"].filter(Boolean).join(", ")} } from "./svg";`,
  ].filter(Boolean);
  return [
    "// Generated from voyageurs-fe by scripts/sync-fe-icons.mjs. Do not edit.",
    ...imports,
    body,
  ].join("\n");
};

readdirSync(FE)
  .filter((file) => file.endsWith(".tsx") && !SKIP.has(file))
  .forEach((file) => writeFileSync(new URL(file, APP), convertIcon(readFileSync(new URL(file, FE), "utf8"))));
