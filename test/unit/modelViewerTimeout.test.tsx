import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ModelViewer from "@/components/three-d/ModelViewer";

vi.mock("@react-three/fiber", async () => {
  const React = await import("react");

  return {
    Canvas: ({ children }: { children: React.ReactNode }) => {
      const [ready, setReady] = React.useState(false);
      React.useEffect(() => setReady(true), []);
      return <div>{ready ? children : null}</div>;
    },
  };
});

vi.mock("@react-three/drei", async () => {
  const THREE = await import("three");
  const scene = new THREE.Group();
  const useGLTF = Object.assign(vi.fn(() => ({ scene })), { clear: vi.fn() });

  return {
    Center: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    ContactShadows: () => null,
    OrbitControls: () => null,
    useGLTF,
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("3D 模型加载超时判定", () => {
  it.each([
    "/models/dougong.glb",
    "/models/liuliwa.glb",
    "/models/lizhu.glb",
  ])("%s 成功加载后不会被旧计时器误判", (modelPath) => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(<ModelViewer modelPath={modelPath} />);

    expect(screen.queryByText("正在加载3D模型...")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(15_001);
    });

    expect(screen.queryByText("模型加载时间较长")).not.toBeInTheDocument();
    expect(screen.queryByText("模型加载失败")).not.toBeInTheDocument();
  });
});
