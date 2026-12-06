"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import FoldStructure from "./FoldStructure";

function StaticVisual() {
  return (
    <div data-testid="fold-static">
      <FoldStructure />
    </div>
  );
}

const FoldScene = dynamic(
  () => import("@/scenes/threshold/FoldScene"),
  {
    ssr: false,
    loading: () => <StaticVisual />,
  },
);

class GraphicsBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return <StaticVisual />;
    }

    return this.props.children;
  }
}

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(motionQuery);

  media.addEventListener("change", callback);

  return () => {
    media.removeEventListener("change", callback);
  };
}

function getSnapshot() {
  return window.matchMedia(motionQuery).matches;
}

function getServerSnapshot() {
  return true;
}

export default function FoldVisual() {
  const reducedMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (reducedMotion) {
    return <StaticVisual />;
  }

  return (
    <GraphicsBoundary>
      <FoldScene />
    </GraphicsBoundary>
  );
}
