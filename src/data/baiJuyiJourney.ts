import changanMap from "@/assets/changan.webp";
import luoyangMap from "@/assets/luoyang.webp";
import baiJuyiYoung from "@/assets/bjy_1_rw.webp";
import baiJuyiOfficial from "@/assets/bjy_2_rw.webp";
import baiJuyiMature from "@/assets/bjy_3_rw.webp";
import baiJuyiElder from "@/assets/bjy_4_rw.webp";
import baiJuyiYoungAvatar from "@/assets/characters/bai-juyi-29-south.png";
import baiJuyiOfficialAvatar from "@/assets/characters/bai-juyi-40-south.png";
import baiJuyiMatureAvatar from "@/assets/characters/bai-juyi-50-south.png";
import baiJuyiElderAvatar from "@/assets/characters/bai-juyi-65-south.png";
import { baiJuyiTimeline } from "@/data/buildings";

export type JourneyCityId = "changan" | "luoyang";
export type JourneyStopId = "minju" | "guanshi" | "zhaidi" | "yuanlin";
export type JourneyPhase = "idle" | "moving" | "cityTransition";

export interface JourneyPosition {
  x: number;
  y: number;
}

export interface JourneyStop {
  id: JourneyStopId;
  city: JourneyCityId;
  name: string;
  route: `/${JourneyStopId}`;
  position: JourneyPosition;
  period: string;
  age: string;
  year: string;
  event: string;
  description: string;
  profileSrc: string;
  avatarSrc?: string;
}

export interface CityDescription {
  title: string;
  subtitle: string;
  description: string;
  quotation: string;
  mapSrc: string;
  mapAlt: string;
  aspectRatio: string;
  features: Array<{
    title: string;
    content: string;
  }>;
}

const stopMeta: Record<
  JourneyStopId,
  Pick<JourneyStop, "city" | "name" | "route" | "position" | "profileSrc" | "avatarSrc">
> = {
  minju: {
    city: "changan",
    name: "常乐坊",
    route: "/minju",
    position: { x: 69, y: 65 },
    profileSrc: baiJuyiYoung,
    avatarSrc: baiJuyiYoungAvatar,
  },
  guanshi: {
    city: "changan",
    name: "皇城",
    route: "/guanshi",
    position: { x: 50, y: 53 },
    profileSrc: baiJuyiOfficial,
    avatarSrc: baiJuyiOfficialAvatar,
  },
  zhaidi: {
    city: "changan",
    name: "新昌坊",
    route: "/zhaidi",
    position: { x: 82, y: 78 },
    profileSrc: baiJuyiMature,
    avatarSrc: baiJuyiMatureAvatar,
  },
  yuanlin: {
    city: "luoyang",
    name: "履道里",
    route: "/yuanlin",
    position: { x: 65, y: 74 },
    profileSrc: baiJuyiElder,
    avatarSrc: baiJuyiElderAvatar,
  },
};

const journeyOrder: JourneyStopId[] = ["minju", "guanshi", "zhaidi", "yuanlin"];

export const journeyStops: JourneyStop[] = journeyOrder.map((id) => {
  const timeline = baiJuyiTimeline.find((item) => item.buildingId === id);

  if (!timeline) {
    throw new Error(`Missing Bai Juyi timeline entry for ${id}`);
  }

  return {
    id,
    ...stopMeta[id],
    period: timeline.period,
    age: timeline.age,
    year: timeline.year,
    event: timeline.event,
    description: timeline.description,
  };
});

export const cityDescriptions: Record<JourneyCityId, CityDescription> = {
  changan: {
    title: "长安城",
    subtitle: "大唐帝都 · 万国来朝",
    description:
      "长安城是唐代的首都，也是当时世界上最大的城市之一。城市规划严谨，采用里坊制布局，共有108个里坊，东西两市繁华异常。",
    quotation: "长安自古帝王都",
    mapSrc: changanMap,
    mapAlt: "唐代长安城坊里布局图",
    aspectRatio: "4 / 3",
    features: [
      {
        title: "里坊制度",
        content:
          "长安城以朱雀大街为中轴，左右对称分布108个里坊。每个里坊四周筑有围墙，设坊门，实行严格的宵禁制度。",
      },
      {
        title: "宫城布局",
        content:
          "大明宫、太极宫、兴庆宫三大宫殿群构成皇权中心。含元殿、宣政殿、紫宸殿形成'前三殿'格局，彰显皇家威严。",
      },
      {
        title: "建筑风格",
        content:
          "唐代长安建筑雄浑大气，斗拱硕大，出檐深远。官式建筑多用琉璃瓦顶，朱红立柱，体现盛唐气象。",
      },
      {
        title: "市井文化",
        content:
          "东市、西市为商业中心，汇聚各国商人。民居多为夯土墙、茅草顶的简朴建筑，反映等级分明的社会结构。",
      },
    ],
  },
  luoyang: {
    title: "洛阳城",
    subtitle: "神都风华 · 文人雅集",
    description:
      "洛阳城是唐代的东都，也是武则天时期的神都。这里园林兴盛，文人荟萃，白居易晚年便定居于此，营造履道里园林。",
    quotation: "洛阳亲友如相问",
    mapSrc: luoyangMap,
    mapAlt: "唐代洛阳城坊里布局图",
    aspectRatio: "1 / 1",
    features: [
      {
        title: "园林艺术",
        content:
          "洛阳私家园林兴盛，讲究'虽由人作，宛自天开'。引水入园，叠石造山，亭台水榭错落有致，体现文人审美。",
      },
      {
        title: "水系设计",
        content:
          "洛河穿城而过，城内水网密布。履道里宅园引洛河支流入园，形成蜿蜒水系，池塘映月，景色宜人。",
      },
      {
        title: "文人宅邸",
        content:
          "洛阳多文人雅士宅邸，如履道里白居易故居。四合院布局，回廊连接，前堂后寝，兼具实用与雅致。",
      },
      {
        title: "佛教文化",
        content:
          "龙门石窟、白马寺等佛教圣地环绕洛阳。建筑风格融合中原与西域元素，彩绘壁画精美绝伦。",
      },
    ],
  },
};
