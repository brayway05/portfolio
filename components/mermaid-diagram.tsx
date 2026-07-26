'use client';

import * as React from 'react';
import mermaid from 'mermaid';

let mermaidInitialized = false;

function initMermaid() {
  if (mermaidInitialized) {
    return;
  }
  mermaid.initialize({
    startOnLoad: false,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'inherit',
    flowchart: {
      useMaxWidth: true,
      htmlLabels: true,
      curve: 'basis',
    },
  });
  mermaidInitialized = true;
}

export const MermaidRenderContext = React.createContext(true);

type MermaidDiagramProps = {
  chart: string;
};

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const enabled = React.useContext(MermaidRenderContext);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [renderKey, setRenderKey] = React.useState(0);

  React.useEffect(() => {
    if (enabled) {
      setRenderKey((k) => k + 1);
    }
  }, [enabled, chart]);

  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    let cancelled = false;
    const id = `mermaid-${renderKey}-${Math.random().toString(36).slice(2)}`;

    const frame = requestAnimationFrame(() => {
      initMermaid();
      container.innerHTML = '';

      mermaid
        .render(id, chart)
        .then(({ svg }) => {
          if (!cancelled) {
            container.innerHTML = svg;
          }
        })
        .catch(() => {
          if (!cancelled) {
            container.innerHTML = `<pre class="overflow-x-auto whitespace-pre-wrap text-xs text-destructive">${chart}</pre>`;
          }
        });
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [chart, enabled, renderKey]);

  return (
    <div
      ref={containerRef}
      className="not-prose my-4 w-full overflow-x-auto rounded-md border bg-muted/30 p-4 [&_svg]:h-auto [&_svg]:max-w-full"
      aria-label="Diagram"
    />
  );
}
