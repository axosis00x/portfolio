"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import type {
  ForceGraphMethods,
  GraphData,
  LinkObject,
  NodeObject,
} from "react-force-graph-2d";
import { useRouter } from "next/navigation";
import { LocateFixed, Minus, Plus } from "lucide-react";
import { PROJECTS } from "@/data/projectData";
import { BLOG_POSTS } from "@/data/blogData";

interface CustomNode extends NodeObject {
  id: string;
  name: string;
  path?: string;
  external?: boolean;
}

const NODE_VAL = 6;
const TRUNK_IDS = new Set(["about", "projects", "blog", "contact"]);

const Graph = () => {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<
    | ForceGraphMethods<NodeObject<CustomNode>, LinkObject<CustomNode>>
    | undefined
  >(undefined);
  const didInitialFitRef = useRef(false);
  const [dimensions, setDimensions] = useState({ w: 400, h: 260 });
  const [isDark, setIsDark] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setDimensions({ w: entry.contentRect.width, h: 260 });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const data = useMemo<GraphData<CustomNode>>(() => {
    const nodes: CustomNode[] = [
      { id: "about", name: "About", path: "/", val: NODE_VAL },
      { id: "projects", name: "Projects", path: "/projects", val: NODE_VAL },
      { id: "blog", name: "Blog", path: "/blogs", val: NODE_VAL },
      { id: "contact", name: "Contact", path: "/contact", val: NODE_VAL },
      ...PROJECTS.map(
        (project): CustomNode => ({
          id: `project-${project.id}`,
          name: project.title,
          path: project.link,
          external: true,
          val: NODE_VAL,
        }),
      ),
      ...BLOG_POSTS.map(
        (post): CustomNode => ({
          id: `blog-${post.id}`,
          name: post.title,
          path: post.slug,
          val: NODE_VAL,
        }),
      ),
    ];

    const links = [
      { source: "about", target: "projects" },
      { source: "about", target: "blog" },
      { source: "about", target: "contact" },
      ...PROJECTS.map((project) => ({
        source: "projects",
        target: `project-${project.id}`,
      })),
      ...BLOG_POSTS.map((post) => ({
        source: "blog",
        target: `blog-${post.id}`,
      })),
    ];

    return { nodes, links };
  }, []);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    graph.d3Force("charge")?.strength(-90);
    graph.d3Force("link")?.distance(38);
  }, []);

  const colors = {
    bg: isDark ? "#080808" : "#ffffff",
    node: isDark ? "#c084fc" : "#7c3aed",
    link: isDark ? "#374151" : "#cbd5e1",
    text: isDark ? "#e5e7eb" : "#111827",
  };

  const navigateToNode = (node: CustomNode) => {
    if (!node.path) return;
    if (node.external) {
      window.open(node.path, "_blank", "noopener,noreferrer");
    } else {
      router.push(node.path);
    }
  };

  const zoomBy = (factor: number) => {
    const graph = graphRef.current;
    if (!graph) return;
    graph.zoom(Math.min(6, Math.max(0.25, graph.zoom() * factor)), 180);
  };

  const fitGraph = () => graphRef.current?.zoomToFit(350, 28);

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-lg overflow-hidden border border-gray-300 dark:border-[#3a3a3c] bg-white dark:bg-[#0a0a0a] shadow-[3px_3px_0_0_rgba(0,0,0,0.06)] dark:shadow-[3px_3px_0_0_rgba(255,255,255,0.04)] cursor-grab active:cursor-grabbing"
    >
      <ForceGraph2D<CustomNode>
        ref={graphRef}
        width={dimensions.w}
        height={dimensions.h}
        graphData={data}
        backgroundColor={colors.bg}
        nodeLabel={() => ""}
        enablePointerInteraction
        enablePanInteraction
        enableZoomInteraction
        cooldownTicks={150}
        d3VelocityDecay={0.35}
        d3AlphaDecay={0.02}
        linkColor={() => colors.link}
        linkWidth={1.5}
        linkCurvature={0}
        onNodeClick={(node) => navigateToNode(node as CustomNode)}
        onNodeHover={(node) => {
          if (!containerRef.current) return;
          containerRef.current.style.cursor = node?.path ? "pointer" : "grab";
          setHoveredId((node as CustomNode | null)?.id ?? null);
        }}
        nodeCanvasObject={(node, ctx, globalScale) => {
          const customNode = node as CustomNode;
          const r = (node.val ?? NODE_VAL) * 0.8;
          const showLabel =
            globalScale > 0.6 &&
            (TRUNK_IDS.has(customNode.id) || customNode.id === hoveredId);

          ctx.shadowColor = colors.node;
          ctx.shadowBlur = isDark ? 10 : 2;

          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
          ctx.fillStyle = colors.node;
          ctx.fill();

          ctx.shadowBlur = 0;

          if (showLabel) {
            const fontSize = 12 / globalScale;
            const { fontFamily } = getComputedStyle(ctx.canvas);
            ctx.font = `500 ${fontSize}px ${fontFamily}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = colors.text;
            ctx.fillText(node.name, node.x!, node.y! + r + 5 / globalScale);
          }
        }}
        onEngineStop={() => {
          if (didInitialFitRef.current) return;
          didInitialFitRef.current = true;
          fitGraph();
        }}
      />

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1 rounded-md border border-gray-200 bg-white/90 p-1 shadow-sm backdrop-blur-sm dark:border-[#3a3a3c] dark:bg-[#111113]/90">
        <button
          type="button"
          onClick={() => zoomBy(1.35)}
          aria-label="Zoom in on navigation map"
          title="Zoom in"
          className="rounded p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-black dark:text-gray-300 dark:hover:bg-[#28282b] dark:hover:text-white"
        >
          <Plus size={14} />
        </button>
        <button
          type="button"
          onClick={() => zoomBy(1 / 1.35)}
          aria-label="Zoom out on navigation map"
          title="Zoom out"
          className="rounded p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-black dark:text-gray-300 dark:hover:bg-[#28282b] dark:hover:text-white"
        >
          <Minus size={14} />
        </button>
        <button
          type="button"
          onClick={fitGraph}
          aria-label="Fit navigation map to view"
          title="Fit graph"
          className="rounded p-1.5 text-gray-600 transition-colors hover:bg-gray-100 hover:text-black dark:text-gray-300 dark:hover:bg-[#28282b] dark:hover:text-white"
        >
          <LocateFixed size={14} />
        </button>
      </div>

      <p className="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-7rem)] truncate rounded-md bg-white/85 px-2 py-1 text-[10px] text-gray-500 backdrop-blur-sm dark:bg-[#111113]/85 dark:text-gray-400 sm:bottom-3 sm:top-auto sm:max-w-none">
        <span className="sm:hidden">Drag · tap node</span>
        <span className="hidden sm:inline">
          Drag to explore · click a node to open
        </span>
      </p>
    </div>
  );
};

export default Graph;
