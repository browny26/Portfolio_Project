"use client";

import { useI18n } from "@/i18n/provider";
import Image from "next/image";
import Button from "../Button";
import { serviceMedia } from "../media";
import Stack, { twice, Words } from "../Stack";

const COLORS = ["#2f6bff", "#8ec1ff", "#eef4ff"];

function Shot({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={750}
      height={500}
      sizes="40vw"
      draggable={false}
    />
  );
}

export default function Services() {
  const { t, href } = useI18n();
  const h = t.ui.home;

  const media = [
    <div key="code" className="media-column">
      <div>
        {twice(serviceMedia.column).map((src, i) => (
          <Shot key={i} src={src} />
        ))}
      </div>
    </div>,
    <div key="design" className="media-rows">
      {serviceMedia.rows.map((row, r) => (
        <div key={r}>
          {twice(row).map((src, i) => (
            <Shot key={i} src={src} />
          ))}
        </div>
      ))}
    </div>,
    <Words key="ai" words={h.aiVerbs} />,
  ];

  return (
    <Stack
      tone="a"
      label={h.servicesLabel}
      cards={h.services.map((service, i) => ({
        ...service,
        listLabel: h.servicesList,
        background: COLORS[i],
        action: (
          <Button href={href("/contact")} tone="black" label={t.nav.contact}>
            {h.servicesCta}
          </Button>
        ),
        media: media[i],
      }))}
    />
  );
}
