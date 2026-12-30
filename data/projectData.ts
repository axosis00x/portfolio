import type { Project } from "@/types";

export type { Project };

export const PROJECTS: Project[] = [
  {
    id: "1",
    title: "My portfolio",
    description:
      "A minimalist personal portfolio featuring an interactive force-directed graph for navigation, built with Next.js.",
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
      "A commercial e-commerce website promoting & featuring tourism in Nepal",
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
      "My declarative NixOS configuration and personal development environment.",
    tech: ["Nix", "NixOS", "Home Manager"],
    link: "https://github.com/axosis00x/nyxcraft",
    github: "https://github.com/axosis00x/nyxcraft",
    image: "/projects/nyxcraft.png",
  },
  {
    id: "4",
    title: "Architectfolio",
    description:
      "A minimal and slick portfolio designed for my Architect Brother.",
    tech: ["React", "Typescript", "Minimal"],
    link: "https://sajan-lama.vercel.app",
    github: "https://github.com/axosis00x",
    sourceDisabled: true,
    image: "/projects/architectfolio.png",
    stars: 1,
  },
];
