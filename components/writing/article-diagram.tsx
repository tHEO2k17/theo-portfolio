"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { sizeSvg } from "@/lib/writing/diagram-svg";

type ArticleDiagramProps = {
  label: string;
  description: string;
  mermaid: string;
  nodes: string[];
  className?: string;
};

let mermaidInitialized = false;

async function renderMermaid(source: string, elementId: string) {
  const mermaid = (await import("mermaid")).default;

  if (!mermaidInitialized) {
    const ink = "#090909";
    const cream = "#f4f0e8";
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      // Mermaid 12 defaults to the ELK layout and a new look, which re-lay
      // out and recolour existing diagrams. Keep the layout and look the
      // diagrams were drawn for.
      layout: "dagre",
      look: "classic",
      themeVariables: {
        darkMode: false,
        background: cream,
        mainBkg: cream,
        nodeBorder: ink,
        nodeTextColor: ink,
        clusterBkg: cream,
        clusterBorder: ink,
        titleColor: ink,
        edgeLabelBackground: cream,
        // The page's own type, so diagrams read as part of the article.
        fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
        fontSize: "15px",
        lineColor: ink,
        primaryColor: cream,
        primaryTextColor: ink,
        primaryBorderColor: ink,
        secondaryColor: cream,
        tertiaryColor: cream,
        textColor: ink,
        actorBkg: cream,
        actorBorder: ink,
        actorTextColor: ink,
        actorLineColor: ink,
        signalColor: ink,
        signalTextColor: ink,
        labelBoxBkgColor: cream,
        labelBoxBorderColor: ink,
        labelTextColor: ink,
        loopTextColor: ink,
        noteBkgColor: cream,
        noteBorderColor: ink,
        noteTextColor: ink,
        activationBkgColor: "#e4ded2",
        activationBorderColor: ink,
        sequenceNumberColor: cream,
      },
      flowchart: {
        htmlLabels: false,
        curve: "linear",
        padding: 14,
        nodeSpacing: 32,
        rankSpacing: 40,
        useMaxWidth: false,
      },
      sequence: {
        useMaxWidth: false,
        mirrorActors: false,
        width: 120,
        actorMargin: 28,
        messageMargin: 32,
        boxMargin: 8,
      },
      state: {
        useMaxWidth: false,
        nodeSpacing: 36,
        rankSpacing: 40,
      },
    });
    mermaidInitialized = true;
  }

  return mermaid.render(elementId, source);
}

export function ArticleDiagram({
  label,
  description,
  mermaid: source,
  nodes,
  className,
}: ArticleDiagramProps) {
  const reactId = useId().replace(/:/g, "");
  const stepsId = `diagram-steps-${reactId}`;
  const descriptionId = `diagram-description-${reactId}`;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [svgMarkup, setSvgMarkup] = useState<string | null>(null);
  const [renderError, setRenderError] = useState(false);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    renderMermaid(source, `article-mermaid-${reactId}`)
      .then(({ svg }) => {
        if (cancelled) return;
        setSvgMarkup(sizeSvg(svg));
        setRenderError(false);
      })
      .catch(() => {
        if (cancelled) return;
        setSvgMarkup(null);
        setRenderError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [reactId, source]);

  // A diagram wider than the column scrolls sideways. Only then does it take
  // keyboard focus, so arrow keys can scroll it (WCAG 2.1.1).
  useEffect(() => {
    const element = scrollRef.current;
    if (!element || !svgMarkup) return;
    const measure = () =>
      setScrollable(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [svgMarkup]);

  return (
    <figure className={cn("diagram", className)}>
      <figcaption>{label}</figcaption>
      <div
        ref={scrollRef}
        className="diagram-canvas"
        role="img"
        aria-label={`Diagram: ${label}`}
        aria-describedby={`${descriptionId} ${stepsId}`}
        tabIndex={scrollable ? 0 : undefined}
        data-scrollable={scrollable || undefined}
      >
        {svgMarkup ? (
          <div dangerouslySetInnerHTML={{ __html: svgMarkup }} />
        ) : renderError ? (
          <pre>{source}</pre>
        ) : (
          <div className="h-24" aria-hidden="true" />
        )}
      </div>
      <p id={descriptionId} className="diagram-description">
        {description}
      </p>
      <ol id={stepsId} className="sr-only">
        {nodes.map((node, index) => (
          <li key={`${index}-${node}`}>{node}</li>
        ))}
      </ol>
    </figure>
  );
}
