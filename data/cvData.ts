interface CvEntry {
  title: string;
  detail: string;
  period: string;
  link?: string;
  points?: string[];
}

export const CV_SUMMARY =
  "Full-stack developer and Linux enthusiast building web applications with Next.js, React and Express.js. Experienced in working with clients, building commercial web applications and managing projects from design through to deployment. Passionate about building innovative solutions to real-world problems and exploring emerging technologies.";

export const CV_PROJECTS: CvEntry[] = [
  {
    title: "Altigo Himalayan Treks",
    detail: "Web development",
    period: "Mar 2026 - Apr 2026",
    link: "https://altigohimalayantreks.com",
    points: [
      "Developed a commercial e-commerce website that promotes and features tourism in Nepal.",
      "Built responsive pages that showcase treks and destinations on desktop and mobile.",
      "Refined layouts through testing and feedback to improve usability.",
    ],
  },
  {
    title: "Lily",
    detail: "Blood, WebAssembly, WebGL",
    period: "Dec 2026",
    link: "https://subashlamatamang.com.np/projects/lily",
    points: [
      "Built an interactive bouquet of lilies as a desktop app, drawn from hundreds of thousands of points.",
      "Brought it to the browser with WebAssembly, with the drawing moved to the graphics card.",
    ],
  },
  {
    title: "Nyxcraft",
    detail: "Nix, Linux",
    period: "Jun 2026 - Present",
    link: "https://github.com/axosis00x/nyxcraft",
    points: [
      "Built a personal, reproducible Linux setup using Nix's declarative configuration.",
      "Keep all my system and dev tool configs under version control so nothing gets lost.",
      "Cut the time it takes to get a new machine up and running from hours to minutes.",
    ],
  },
  {
    title: "Personal portfolio",
    detail: "Next.js, Vercel, Cloudflare",
    period: "Jan 2026 - Apr 2026",
    link: "https://subashlamatamang.com.np",
    points: [
      "Designed and built my portfolio with Next.js, keeping it minimal so the work speaks for itself.",
      "Optimized images and assets so pages stay fast even on slower connections.",
      "Deployed it on Vercel behind Cloudflare for quick, reliable delivery anywhere.",
    ],
  },
  {
    title: "Architectfolio",
    detail: "Portfolio website for a client",
    period: "Dec 2025 - Jan 2026",
    link: "https://sajanlama.com",
    points: [
      "Worked directly with the client to turn their ideas into a custom portfolio site.",
      "Handled everything from the first design mockups through to final deployment.",
      "Kept the UI clean and interactive, with page speed as a constant priority.",
    ],
  },
];

export const CV_EDUCATION: CvEntry[] = [
  {
    title: "BSc. (Hons.) in Information Technology",
    detail: "Techspire College",
    period: "2024 - Present",
  },
];

export const CV_SKILLS: [string, string][] = [
  ["Languages", "TypeScript, JavaScript, Python, Go (basics), Java (basics), QML (Quickshell)"],
  ["Frontend", "Next.js, React, Tailwind CSS, HTML, CSS"],
  ["Backend", "Node.js, Express.js, REST APIs"],
  ["Tools & platforms", "Git, Linux (SSH, Docker, Bash), Figma, Google Search Console"],
  ["Cloud & hosting", "Vercel, Cloudflare"],
];

export const CV_STRENGTHS: [string, string][] = [
  ["Communication", "Clear communication with teammates, supervisors and clients"],
  ["Team collaboration", "Working with others towards shared project goals"],
  ["Learning", "Self-directed learning, exploring new tools and platforms"],
  ["Time management", "Balancing coursework, client deadlines and competing priorities"],
  ["Flexibility", "Adapting to changing design and development requirements"],
];

export const CV_LANGUAGES: [string, string][] = [
  ["Nepali", "Native, fluent"],
  ["Tamang", "Native, fluent"],
  ["English", "Fluent"],
  ["Hindi", "Conversational"],
  ["Japanese", "Basic"],
];
