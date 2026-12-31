import type { Project } from "@/types";

export type { Project };

export const PROJECTS: Project[] = [
  {
    id: "5",
    title: "Lily",
    description:
      "Lilies made of hundreds of thousands of points. Fold them, spin them, change their colors. It runs right here in your browser.",
    tech: ["Blood", "WebAssembly", "WebGL"],
    link: "/projects/lily",
    github: "https://github.com/axosis00x/lily",
    image: "/projects/lily-moonlight.webp",
    isFeatured: true,
  },
  {
    id: "1",
    title: "My portfolio",
    description:
      "The site you're on right now. Built around a graph you can drag, with a few things hidden for the curious.",
    tech: ["React", "TypeScript", "2D Graph", "Tailwind"],
    link: "https://subashlamatamang.com.np",
    github: "https://github.com/axosis00x/portfolio",
    image: "/projects/portfolio.webp",
    isFeatured: true,
  },
  {
    id: "2",
    title: "Altigo Himalayan Treks",
    description:
      "A website for a trekking company in Nepal, made to get people off the couch and into the Himalayas.",
    tech: ["NextJs", "TypeScript", "React"],
    link: "https://altigohimalayantreks.com",
    github: "https://github.com/axosis00x/altigo-himalayan-treks",
    image: "/projects/altigohimalayantreks.webp",
    isFeatured: true,
  },
  {
    id: "3",
    title: "Nyxcraft",
    description:
      "My whole NixOS setup as code. If something breaks, I roll back and carry on.",
    tech: ["Nix", "NixOS", "Home Manager"],
    link: "https://github.com/axosis00x/nyxcraft",
    github: "https://github.com/axosis00x/nyxcraft",
    image: "/projects/nyxcraft.webp",
  },
  {
    id: "4",
    title: "Architectfolio",
    description:
      "A minimal portfolio for my architect brother. He designs buildings, so the bar was high.",
    tech: ["React", "Typescript", "Minimal"],
    link: "https://sajan-lama.vercel.app",
    github: "https://github.com/axosis00x",
    sourceDisabled: true,
    image: "/projects/architectfolio.png",
    stars: 1,
  },
];
