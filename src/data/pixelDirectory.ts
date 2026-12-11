import baiJuyiYoung from "@/assets/characters/bai-juyi-29-south.png";
import baiJuyiOfficial from "@/assets/characters/bai-juyi-40-south.png";
import baiJuyiMature from "@/assets/characters/bai-juyi-50-south.png";
import baiJuyiElder from "@/assets/characters/bai-juyi-65-south.png";
import homeGateSide from "@/assets/navigation/pixel-directory-side/home-gate-side.png";
import imperialOfficeSide from "@/assets/navigation/pixel-directory-side/imperial-office-side.png";
import changleHouseSide from "@/assets/navigation/pixel-directory-side/changle-house-side.webp";
import xinchangMansionSide from "@/assets/navigation/pixel-directory-side/xinchang-mansion-side.webp";
import lidaoGardenSide from "@/assets/navigation/pixel-directory-side/lidao-garden-side.webp";
import { DEV_TOOLS_ENABLED } from "@/lib/runtimeFlags";

export const PIXEL_DIRECTORY_WORLD_WIDTH = 800;
export const PIXEL_DIRECTORY_STEP_DURATION = 450;

export type PixelDirectoryPhase = "idle" | "moving" | "arrived" | "openingTools";
export type PixelDirectoryLandmarkId = "home" | "minju" | "guanshi" | "zhaidi" | "yuanlin";
export type PixelDirectoryShortcutId = "research" | "tools";
export type PixelDirectoryRoute = "/" | "/minju" | "/guanshi" | "/zhaidi" | "/yuanlin" | "/research";
export type PixelDirectoryToolRoute =
  | "/model-test"
  | "/png-to-webp"
  | "/coordinate-debugger"
  | "/background-remover";

export interface PixelDirectoryLandmark {
  id: PixelDirectoryLandmarkId;
  label: string;
  subtitle: string;
  route: Exclude<PixelDirectoryRoute, "/research">;
  x: number;
  labelSide: "left" | "right";
  assetSrc?: string;
  avatarSrc: string;
  ageLabel: string;
  fallbackKind: "gate" | "cottage" | "hall" | "mansion" | "garden";
}

export interface RouteDirectoryShortcut {
  id: "research";
  kind: "route";
  label: string;
  description: string;
  route: "/research";
}

export interface ToolsDirectoryShortcut {
  id: "tools";
  kind: "tools";
  label: string;
  description: string;
}

export type PixelDirectoryShortcut = RouteDirectoryShortcut | ToolsDirectoryShortcut;

export interface PixelDirectoryTool {
  route: PixelDirectoryToolRoute;
  label: string;
  description: string;
  icon: "model" | "image" | "coordinate" | "eraser";
}

export interface PixelDirectoryRouteState {
  pageLabel: string;
  anchorIndex: number;
  activeLandmarkId: PixelDirectoryLandmarkId | null;
  activeShortcutId: PixelDirectoryShortcutId | null;
}

export const journeyLandmarks: PixelDirectoryLandmark[] = [
  {
    id: "home",
    label: "首页",
    subtitle: "首页城门",
    route: "/",
    x: 80,
    labelSide: "right",
    assetSrc: homeGateSide,
    avatarSrc: baiJuyiYoung,
    ageLabel: "二十九岁",
    fallbackKind: "gate",
  },
  {
    id: "minju",
    label: "常乐坊",
    subtitle: "民居建筑",
    route: "/minju",
    x: 240,
    labelSide: "right",
    assetSrc: changleHouseSide,
    avatarSrc: baiJuyiYoung,
    ageLabel: "二十九岁",
    fallbackKind: "cottage",
  },
  {
    id: "guanshi",
    label: "皇城",
    subtitle: "官式建筑",
    route: "/guanshi",
    x: 400,
    labelSide: "right",
    assetSrc: imperialOfficeSide,
    avatarSrc: baiJuyiOfficial,
    ageLabel: "三十六岁",
    fallbackKind: "hall",
  },
  {
    id: "zhaidi",
    label: "新昌坊",
    subtitle: "宅邸建筑",
    route: "/zhaidi",
    x: 560,
    labelSide: "right",
    assetSrc: xinchangMansionSide,
    avatarSrc: baiJuyiMature,
    ageLabel: "五十岁",
    fallbackKind: "mansion",
  },
  {
    id: "yuanlin",
    label: "履道里",
    subtitle: "园林建筑",
    route: "/yuanlin",
    x: 720,
    labelSide: "right",
    assetSrc: lidaoGardenSide,
    avatarSrc: baiJuyiElder,
    ageLabel: "六十五岁",
    fallbackKind: "garden",
  },
];

export const directoryShortcuts: PixelDirectoryShortcut[] = [
  {
    id: "research",
    kind: "route",
    label: "藏书阁",
    description: "进入建筑考据说明",
    route: "/research",
  },
  ...(DEV_TOOLS_ENABLED ? [{
    id: "tools",
    kind: "tools",
    label: "百工坊",
    description: "打开模型、图像与坐标工具",
  } as ToolsDirectoryShortcut] : []),
];

export const pixelDirectoryTools: PixelDirectoryTool[] = DEV_TOOLS_ENABLED ? [
  {
    route: "/model-test",
    label: "乐天观筑",
    description: "观其形制，察其精微——模型预览",
    icon: "model",
  },
  {
    route: "/png-to-webp",
    label: "丹青化境",
    description: "丹青妙笔，化境新生——图像转换",
    icon: "image",
  },
  {
    route: "/coordinate-debugger",
    label: "经纬定位",
    description: "经纬天地，定位精准——坐标获取",
    icon: "coordinate",
  },
  {
    route: "/background-remover",
    label: "素影清尘",
    description: "素影轻拂，清除尘埃——去背工具",
    icon: "eraser",
  },
] : [];

export function getPixelDirectoryRouteState(pathname: string): PixelDirectoryRouteState {
  if (pathname.startsWith("/palace/")) {
    return {
      pageLabel: "皇城",
      anchorIndex: 2,
      activeLandmarkId: "guanshi",
      activeShortcutId: null,
    };
  }

  if (pathname === "/research") {
    return {
      pageLabel: "藏书阁",
      anchorIndex: journeyLandmarks.length - 1,
      activeLandmarkId: null,
      activeShortcutId: "research",
    };
  }

  if (
    pathname === "/model-test" ||
    pathname === "/png-to-webp" ||
    pathname === "/coordinate-debugger" ||
    pathname === "/background-remover"
  ) {
    return {
      pageLabel: "百工坊",
      anchorIndex: 0,
      activeLandmarkId: null,
      activeShortcutId: "tools",
    };
  }

  const landmarkIndex = journeyLandmarks.findIndex((landmark) => landmark.route === pathname);
  if (landmarkIndex >= 0) {
    const landmark = journeyLandmarks[landmarkIndex];
    return {
      pageLabel: landmark.label,
      anchorIndex: landmarkIndex,
      activeLandmarkId: landmark.id,
      activeShortcutId: null,
    };
  }

  return {
    pageLabel: "首页",
    anchorIndex: 0,
    activeLandmarkId: journeyLandmarks[0].id,
    activeShortcutId: null,
  };
}

export function getPixelDirectoryIndex(pathname: string) {
  return getPixelDirectoryRouteState(pathname).anchorIndex;
}
