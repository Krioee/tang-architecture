import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import GardenWalkthrough from "@/components/three-d/GardenWalkthrough";
import ZhaidiConstruction from "@/components/three-d/ZhaidiConstruction";

class AudioMock extends EventTarget {
  src = "";
  loop = false;
  volume = 1;
  currentTime = 0;
  paused = true;
  play = vi.fn().mockRejectedValue(new DOMException("blocked", "NotAllowedError"));
  pause = vi.fn(() => {
    this.paused = true;
    this.dispatchEvent(new Event("pause"));
  });
  load = vi.fn();
  removeAttribute = vi.fn();
}

afterEach(() => vi.unstubAllGlobals());

describe("音视频失败状态", () => {
  it("园林音乐默认暂停，播放被拒绝后回退并提示", async () => {
    vi.stubGlobal("Audio", AudioMock);
    render(<GardenWalkthrough />);

    const playButton = screen.getByRole("button", { name: "播放背景音乐" });
    fireEvent.click(playButton);

    expect(await screen.findByText("浏览器未能播放背景音乐，请再次点击")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "播放背景音乐" })).toBeInTheDocument();
  });

  it("宅邸视频以媒体事件驱动按钮，并显示加载错误", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new DOMException("blocked", "NotAllowedError"));
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
    render(<ZhaidiConstruction building={{} as never} />);

    const video = document.querySelector("video");
    expect(video).not.toBeNull();
    expect(screen.getByRole("button", { name: "播放建造视频" })).toBeInTheDocument();
    fireEvent.play(video!);
    await waitFor(() => expect(screen.getByRole("button", { name: "暂停建造视频" })).toBeInTheDocument());
    fireEvent.pause(video!);
    await waitFor(() => expect(screen.getByRole("button", { name: "播放建造视频" })).toBeInTheDocument());
    fireEvent.error(video!);
    expect(await screen.findByText("视频加载失败")).toBeInTheDocument();
  });
});
