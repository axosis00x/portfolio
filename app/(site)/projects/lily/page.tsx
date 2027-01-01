import LilyPage from "@/components/projects/lily/lily-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Lily",
  description:
    "Interactive lilies drawn from hundreds of thousands of points, written in Blood and running live in your browser.",
  path: "/projects/lily",
});

export default function Page() {
  return <LilyPage />;
}
