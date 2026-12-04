"use client";

import { useEffect, useId, useState } from "react";
import type { ArticleDiagramVariant } from "@/lib/media";
import { buildArticleDiagramMermaid } from "@/lib/writing/article-diagram-mermaid";
import { cn } from "@/lib/utils";

type ArticleDiagramProps = {
  variant: ArticleDiagramVariant;
  nodes: string[];
  label?: string;
  mermaid?: string;
  className?: string;
};

let mermaidInitialized = false;

async function renderMermaid(source: string, elementId: string) {
  const mermaid = (await import("mermaid")).default;

  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: {
        darkMode: false,
        background: "#f4f0e8",
        mainBkg: "#f4f0e8",
        nodeBorder: "#090909",
        nodeTextColor: "#090909",
        clusterBkg: "#f4f0e8",
        clusterBorder: "#090909",
        titleColor: "#090909",
        edgeLabelBackground: "#f4f0e8",
        fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif",
        fontSize: "14px",
        lineColor: "#090909",
        primaryColor: "#f4f0e8",
        primaryTextColor: "#090909",
        primaryBorderColor: "#090909",
        secondaryColor: "#f4f0e8",
        tertiaryColor: "#f4f0e8",
        textColor: "#090909",
      },
      flowchart: {
        htmlLabels: false,
        curve: "linear",
        padding: 14,
        nodeSpacing: 32,
        rankSpacing: 36,
        useMaxWidth: false,
      },
      state: {
        nodeSpacing: 36,
        rankSpacing: 40,
      },
    });
    mermaidInitialized = true;
  }

  return mermaid.render(elementId, source);
}

function normalizeMermaidSvg(svg: string, layout: "wide" | "compact") {
  const cleaned = svg.replace(/\sstyle="[^"]*max-width:[^"]*"/gi, "");

  if (layout === "wide") {
    return cleaned.replace(
      /<svg\b/,
      '<svg width="100%" preserveAspectRatio="xMidYMid meet"',
    );
  }

  return cleaned.replace(/<svg\b/, '<svg preserveAspectRatio="xMidYMid meet"');
}

function getDiagramLayout(
  variant: ArticleDiagramVariant,
  mermaidOverride?: string,
): "wide" | "compact" {
  if (mermaidOverride?.trim()) {
    const source = mermaidOverride.trim();
    if (/flowchart\s+T[BD]/i.test(source)) {
      return "compact";
    }
    if (/C4Container|C4Context|C4Component/i.test(source)) {
      return "wide";
    }
    return "wide";
  }

  return variant === "layers" ? "compact" : "wide";
}

export function ArticleDiagram({
  variant,
  nodes,
  label,
  mermaid: mermaidOverride,
  className,
}: ArticleDiagramProps) {
  const reactId = useId().replace(/:/g, "");
  const stepsId = `diagram-steps-${reactId}`;
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [renderError, setRenderError] = useState(false);

  const source =
    mermaidOverride?.trim() || buildArticleDiagramMermaid(variant, nodes);
  const layout = getDiagramLayout(variant, mermaidOverride);

  useEffect(() => {
    if (!source) return;

    let cancelled = false;
    const elementId = `article-mermaid-${reactId}`;

    renderMermaid(source, elementId)
      .then(({ svg }) => {
        if (!cancelled) {
          setSvgMarkup(normalizeMermaidSvg(svg, layout));
          setRenderError(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSvgMarkup(null);
          setRenderError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reactId, source, layout]);

  if (nodes.length < 2 && !mermaidOverride) {
    return null;
  }

  return (
    <figure className={cn("diagram", className)}>
      {label ? <figcaption>{label}</figcaption> : null}
      <div
        className={layout === "wide" ? "w-full" : "mx-auto w-fit"}
        role="img"
        aria-label={label ? `Diagram: ${label}` : "Diagram"}
        aria-describedby={nodes.length > 0 ? stepsId : undefined}
      >
        {svgMarkup ? (
          <div dangerouslySetInnerHTML={{ __html: svgMarkup }} />
        ) : renderError ? (
          <pre>{source}</pre>
        ) : (
          <div className="h-20" aria-hidden="true" />
        )}
      </div>
      {nodes.length > 0 ? (
        <ol id={stepsId} className="sr-only">
          {nodes.map((node, index) => (
            <li key={`${index}-${node}`}>{node}</li>
          ))}
        </ol>
      ) : null}
    </figure>
  );
}
