import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/PageIntro";
import { WorkIndexList } from "@/components/project/WorkIndexList";
import { Contact } from "@/components/layout/Footer";
import { portfolioProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Selected Works",
  description:
    "Projects in digital products, parametric furniture and architecture, and lattice structures by Zhecheng Cao.",
  alternates: { canonical: "/work" },
};

export default function Work() {
  return (
    <main id="main" className="home">
      <PageIntro
        kickerLeft={`INDEX / 01—${String(portfolioProjects.length).padStart(2, "0")}`}
        kickerRight="SELECTED PROJECTS · 2026"
        lines={["SELECTED", "WORK"]}
        lead="数字产品、参数化家具与建筑、计算结构。每个项目记录了设计过程与验证结果。"
      />
      <WorkIndexList />
      <Contact compact />
    </main>
  );
}
