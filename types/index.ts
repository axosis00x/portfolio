export interface Project {
  id: string;
  title: string;
  description: string;
  tech: string[];
  link: string;
  github?: string;
  sourceDisabled?: boolean;
  image?: string;
  isFeatured?: boolean;
  stars?: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  slug: string;
  // ids from projectData; linked in the navigation graph
  relatedProjects?: string[];
  // only shown with the lights off
  secret?: string;
  isFeatured?: boolean;
}
