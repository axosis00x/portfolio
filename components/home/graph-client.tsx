"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import type {
  ForceGraphMethods,
  LinkObject,
  NodeObject,
} from "react-force-graph-2d";
import { useRouter } from "next/navigation";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { PROJECTS } from "@/data/projectData";
import { BLOG_POSTS } from "@/data/blogData";

type Kind = "page" | "project" | "post" | "tag";

interface GraphNode extends NodeObject {
  id: string;
  name: string;
  kind: Kind;
  path: string;
  radius: number;
  glow: number;
}

interface GraphLink extends LinkObject<GraphNode> {
  sourceId: string;
  targetId: string;
}

const KIND_HINT: Record<Kind, string> = {
  page: "page",
  project: "project, opens in a new tab",
  post: "post",
  tag: "shared by these projects",
};

const PALETTE = {
  dark: {
    background: "#0a0a0a",
    accent: "#ae81ff",
    page: "#ae81ff",
    project: "#d4d4d4",
    post: "#8b8b8f",
    tag: "#6b6b70",
    link: "#3a3a3c",
    text: "#e4e4e4",
  },
  light: {
    background: "#ffffff",
    accent: "#7c3aed",
    page: "#7c3aed",
    project: "#374151",
    post: "#64748b",
    tag: "#6b7280",
    link: "#a3abb8",
    text: "#111827",
  },
};

const buildGraph = () => {
  const pairs: [string, string][] = [
    ["about", "projects"],
    ["about", "blog"],
    ["about", "contact"],
    ...PROJECTS.map((p): [string, string] => ["projects", `project-${p.id}`]),
    ...BLOG_POSTS.map((p): [string, string] => ["blog", `post-${p.id}`]),
    ...BLOG_POSTS.flatMap((post) =>
      (post.relatedProjects ?? []).map((id): [string, string] => [
        `post-${post.id}`,
        `project-${id}`,
      ]),
    ),
  ];

  const tags = new Map<string, { name: string; projects: string[] }>();
  for (const project of PROJECTS) {
    for (const name of project.tech) {
      const key = name.toLowerCase();
      const tag = tags.get(key) ?? { name, projects: [] };
      tag.projects.push(project.id);
      tags.set(key, tag);
    }
  }
  const shared = [...tags].filter(([, tag]) => tag.projects.length > 1);
  for (const [key, tag] of shared) {
    for (const id of tag.projects) pairs.push([`project-${id}`, `tag-${key}`]);
  }

  const neighbours = new Map<string, Set<string>>();
  for (const [a, b] of pairs) {
    neighbours.set(a, (neighbours.get(a) ?? new Set()).add(b));
    neighbours.set(b, (neighbours.get(b) ?? new Set()).add(a));
  }

  const node = (id: string, name: string, kind: Kind, path: string) => ({
    id,
    name,
    kind,
    path,
    radius: 3.6 + Math.sqrt(neighbours.get(id)?.size ?? 0) * 1.8,
    glow: 1,
  });
  const nodes: GraphNode[] = [
    node("about", "About", "page", "/"),
    node("projects", "Projects", "page", "/projects"),
    node("blog", "Blog", "page", "/blogs"),
    node("contact", "Contact", "page", "/contact"),
    ...PROJECTS.map((p) => node(`project-${p.id}`, p.title, "project", p.link)),
    ...BLOG_POSTS.map((p) => node(`post-${p.id}`, p.title, "post", p.slug)),
    ...shared.map(([key, tag]) =>
      node(`tag-${key}`, `#${tag.name}`, "tag", "/projects"),
    ),
  ];
  const links: GraphLink[] = pairs.map(([source, target]) => ({
    source,
    target,
    sourceId: source,
    targetId: target,
  }));

  return { data: { nodes, links }, neighbours };
};

const Graph = () => {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<
    | ForceGraphMethods<NodeObject<GraphNode>, LinkObject<GraphNode, GraphLink>>
    | undefined
  >(undefined);
  const userMovedRef = useRef(false);
  const [width, setWidth] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [hovered, setHovered] = useState<GraphNode | null>(null);

  const { data, neighbours } = useMemo(() => buildGraph(), []);
  const colors = isDark ? PALETTE.dark : PALETTE.light;
  const height = width < 480 ? 260 : 320;

  useEffect(() => {
    const updateTheme = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const resizeObserver = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    resizeObserver.observe(container);
    // the canvas redraws every frame, so stop it off screen
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) graphRef.current?.resumeAnimation();
      else graphRef.current?.pauseAnimation();
    });
    visibilityObserver.observe(container);
    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const hasSize = width > 0;
  useEffect(() => {
    const graph = graphRef.current;
    if (!hasSize || !graph) return;
    graph.d3Force("charge")?.strength(-130);
    // pages always show their name, so they need more room
    graph
      .d3Force("link")
      ?.distance((link: GraphLink) => (link.sourceId === "about" ? 62 : 34));
    graph.d3ReheatSimulation();
  }, [hasSize]);

  const fitGraph = (duration = 350) =>
    graphRef.current?.zoomToFit(duration, width < 480 ? 26 : 36);

  const zoomBy = (factor: number) => {
    const graph = graphRef.current;
    if (!graph) return;
    userMovedRef.current = true;
    graph.zoom(Math.min(6, Math.max(0.5, graph.zoom() * factor)), 180);
  };

  const openNode = (node: GraphNode) => {
    if (node.path.startsWith("http")) {
      window.open(node.path, "_blank", "noopener,noreferrer");
    } else {
      router.push(node.path);
    }
  };

  const isLit = (id: string) =>
    !hovered || hovered.id === id || !!neighbours.get(hovered.id)?.has(id);
  const touchesHovered = (link: GraphLink) =>
    !!hovered && (link.sourceId === hovered.id || link.targetId === hovered.id);

  const drawNode = (
    node: NodeObject<GraphNode>,
    ctx: CanvasRenderingContext2D,
    scale: number,
  ) => {
    const x = node.x ?? 0;
    const y = node.y ?? 0;
    node.glow += ((isLit(node.id) ? 1 : 0.15) - node.glow) * 0.18;
    const isHovered = hovered?.id === node.id;

    ctx.globalAlpha = node.glow;
    ctx.beginPath();
    ctx.arc(x, y, node.radius, 0, Math.PI * 2);
    if (node.kind === "tag") {
      ctx.fillStyle = colors.background;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = isHovered ? colors.accent : colors.tag;
      ctx.stroke();
    } else {
      ctx.fillStyle = isHovered ? colors.accent : colors[node.kind];
      ctx.fill();
    }
    if (isHovered) {
      ctx.beginPath();
      ctx.arc(x, y, node.radius + 3 / scale, 0, Math.PI * 2);
      ctx.lineWidth = 1 / scale;
      ctx.strokeStyle = colors.accent;
      ctx.stroke();
    }

    const zoomed = Math.min(1, Math.max(0, (scale - 2) / 0.8));
    const labelAlpha =
      node.kind === "page" || (hovered && isLit(node.id)) ? 1 : zoomed;
    if (labelAlpha > 0) {
      const name =
        node.name.length > 26 && !isHovered
          ? `${node.name.slice(0, 25).trimEnd()}…`
          : node.name;
      ctx.globalAlpha = node.glow * labelAlpha;
      ctx.font = `500 ${11 / scale}px ${getComputedStyle(ctx.canvas).fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3 / scale;
      ctx.strokeStyle = colors.background;
      ctx.strokeText(name, x, y + node.radius + 4 / scale);
      ctx.fillStyle = colors.text;
      ctx.fillText(name, x, y + node.radius + 4 / scale);
    }
    ctx.globalAlpha = 1;
  };

  const buttonClass =
    "rounded p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-black dark:text-gray-300 dark:hover:bg-[#28282b] dark:hover:text-white";

  return (
    <div
      ref={containerRef}
      style={{ height }}
      onPointerDown={() => {
        userMovedRef.current = true;
      }}
      className="relative w-full rounded-lg overflow-hidden border border-gray-300 dark:border-[#3a3a3c] bg-white dark:bg-[#0a0a0a] shadow-[3px_3px_0_0_rgba(0,0,0,0.06)] dark:shadow-[3px_3px_0_0_rgba(255,255,255,0.04)] cursor-grab active:cursor-grabbing"
    >
      {hasSize && (
        <ForceGraph2D<GraphNode, GraphLink>
          ref={graphRef}
          width={width}
          height={height}
          graphData={data}
          backgroundColor={colors.background}
          nodeLabel={() => ""}
          autoPauseRedraw={false}
          minZoom={0.5}
          maxZoom={6}
          // a plain wheel keeps scrolling the page; ctrl/cmd or pinch zooms
          enableZoomInteraction={(event) =>
            event.type !== "wheel" || event.ctrlKey || event.metaKey
          }
          warmupTicks={40}
          cooldownTicks={160}
          d3VelocityDecay={0.3}
          linkColor={(link) =>
            touchesHovered(link)
              ? colors.accent
              : hovered
                ? `${colors.link}55`
                : colors.link
          }
          linkWidth={(link) => (touchesHovered(link) ? 1.6 : 1)}
          linkDirectionalParticles={(link) => (touchesHovered(link) ? 2 : 0)}
          linkDirectionalParticleWidth={2.5}
          linkDirectionalParticleSpeed={0.012}
          linkDirectionalParticleColor={() => colors.accent}
          onNodeClick={openNode}
          onNodeHover={(node) => {
            if (containerRef.current) {
              containerRef.current.style.cursor = node ? "pointer" : "";
            }
            setHovered(node);
          }}
          nodeCanvasObject={drawNode}
          nodePointerAreaPaint={(node, color, ctx) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x ?? 0, node.y ?? 0, node.radius + 4, 0, Math.PI * 2);
            ctx.fill();
          }}
          onEngineTick={() => {
            if (!userMovedRef.current) fitGraph(0);
          }}
        />
      )}

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-md border border-gray-200 bg-white p-1 dark:border-[#3a3a3c] dark:bg-[#111113]">
        <button
          type="button"
          onClick={() => zoomBy(1.35)}
          aria-label="Zoom in on navigation map"
          title="Zoom in"
          className={buttonClass}
        >
          <Plus size={14} />
        </button>
        <button
          type="button"
          onClick={() => zoomBy(1 / 1.35)}
          aria-label="Zoom out on navigation map"
          title="Zoom out"
          className={buttonClass}
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={() => fitGraph()}
          aria-label="Fit navigation map to view"
          title="Fit graph"
          className={buttonClass}
        >
          <LocateFixed size={14} />
        </button>
      </div>

      <p className="pointer-events-none absolute bottom-4 left-4 max-w-[calc(100%-9rem)] text-xs leading-snug text-gray-500 dark:text-gray-400">
        {hovered ? (
          <>
            <span className="text-black dark:text-[#e4e4e4]">
              {hovered.name}
            </span>
            <br />
            {KIND_HINT[hovered.kind]}
          </>
        ) : (
          <span className="hidden sm:inline">Drag the nodes, click one to open it</span>
        )}
      </p>
    </div>
  );
};

export default Graph;
