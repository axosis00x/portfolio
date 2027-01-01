import CvPage from "@/components/cv/cv-page";
import { CV_URL, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "CV",
  description:
    "CV of Subash Lama Tamang, a full-stack developer in Kathmandu, Nepal. Projects, education, skills and languages.",
  path: CV_URL,
});

export default function Page() {
  return <CvPage />;
}
