"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const views = [
  {
    file: "court-axon",
    title: "完整轴测",
    text: "沿正房、天井与两侧厢房观察院落的整体关系。",
  },
  {
    file: "court-open",
    title: "去屋面",
    text: "保留同一机位，露出房间与通廊上方的构架。",
  },
  {
    file: "court-exploded",
    title: "构件分解",
    text: "沿竖向分解，查看屋面、构架和墙体之间的位置关系。",
  },
];

export function ArchitectureAnatomy() {
  const steps = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const nodes = steps.current?.querySelectorAll<HTMLElement>("[data-view]");
    if (!nodes?.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.view));
          }
        }
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="anatomy">
      <figure className="anatomy-stage" aria-hidden="true">
        <div className="anatomy-stack">
          {views.map((view, index) => (
            <div
              key={view.file}
              className={`anatomy-layer${active === index ? "" : " is-dim"}`}
            >
              <Image
                src={`/images/projects/vernacular/current/${view.file}.webp`}
                alt=""
                fill
                quality={90}
                sizes="(max-width: 900px) 86vw, 55vw"
              />
            </div>
          ))}
        </div>
      </figure>

      <div className="anatomy-steps" ref={steps}>
        {views.map((view, index) => (
          <div
            key={view.file}
            data-view={index}
            className={active === index ? "is-active" : undefined}
          >
            <div className="anatomy-step-body">
              <strong>{view.title}</strong>
              <span>{view.text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
