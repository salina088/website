"use client";

import React from "react";
import { HeroSection } from "../HeroSection";
import type {
  CareersHeroContent,
  CareersHiringStep,
  CareersLifeContent,
  CareersRoleItem,
} from "../../careers.types";

export interface CareerLivePreviewProps {
  hero: CareersHeroContent;
  life?: CareersLifeContent;
  roles: CareersRoleItem[];
  hiringProcess?: CareersHiringStep[];
  activeSection?: "hero" | "life" | "roles" | "process" | "all";
  renderLife?: (life: CareersLifeContent) => React.ReactNode;
  renderRoles?: (roles: CareersRoleItem[]) => React.ReactNode;
  renderHiringProcess?: (steps: CareersHiringStep[]) => React.ReactNode;
}

const noopHeroChange = (_nextHero: CareersHeroContent) => {};
const noopAction = () => {};

export function CareerLivePreview({
  hero,
  life,
  roles,
  hiringProcess,
  activeSection = "all",
  renderLife,
  renderRoles,
  renderHiringProcess,
}: CareerLivePreviewProps) {
  const showHero = activeSection === "all" || activeSection === "hero";
  const showLife =
    (activeSection === "all" || activeSection === "life") &&
    Boolean(life) &&
    Boolean(renderLife);
  const showRoles =
    (activeSection === "all" || activeSection === "roles") &&
    Boolean(renderRoles);
  const showProcess =
    (activeSection === "all" || activeSection === "process") &&
    Boolean(hiringProcess) &&
    Boolean(renderHiringProcess);

  const heroProps = {
    content: hero,
    savedContent: hero,
    roles,
    hasUnsavedChanges: false,
    onChange: noopHeroChange,
    onReset: noopAction,
    onPublish: noopAction,
    readOnly: true,
  } as React.ComponentProps<typeof HeroSection>;

  return (
    <div className="space-y-6">
      {showHero && <HeroSection {...heroProps} />}

      {showLife && life && renderLife ? renderLife(life) : null}

      {showRoles && renderRoles ? renderRoles(roles) : null}

      {showProcess && hiringProcess && renderHiringProcess
        ? renderHiringProcess(hiringProcess)
        : null}
    </div>
  );
}