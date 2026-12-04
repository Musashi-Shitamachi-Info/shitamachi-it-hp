"use client";

import { useState } from "react";

import { geoMercator, geoPath } from "d3-geo";
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from "geojson";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";

import tamaTopology from "@/data/tama.json";

type CityProperties = {
  code: string;
  name: string;
  /** true: 出題対象（多摩地区の26市）、false: 背景表示のみ（西多摩郡の町村） */
  quiz: boolean;
};

type CityShape = {
  code: string;
  name: string;
  quiz: boolean;
  path: string;
  centroid: [number, number];
};

const MAP_WIDTH = 800;
const MAP_PADDING = 8;

// 地図データは静的なので、パスの計算はモジュール読み込み時に一度だけ行う
const topology = tamaTopology as unknown as Topology<{ tama: GeometryCollection<CityProperties> }>;
const collection = feature(topology, topology.objects.tama) as FeatureCollection<Polygon | MultiPolygon, CityProperties>;

const projection = geoMercator().fitWidth(MAP_WIDTH - MAP_PADDING * 2, collection);
const pathGenerator = geoPath(projection);
const [[, minY], [, maxY]] = pathGenerator.bounds(collection);
const MAP_HEIGHT = Math.ceil(maxY - minY) + MAP_PADDING * 2;
projection.translate([projection.translate()[0] + MAP_PADDING, projection.translate()[1] - minY + MAP_PADDING]);

const cities: CityShape[] = collection.features.map((f: Feature<Polygon | MultiPolygon, CityProperties>) => ({
  code: f.properties.code,
  name: f.properties.name,
  quiz: f.properties.quiz,
  path: pathGenerator(f) ?? "",
  centroid: pathGenerator.centroid(f),
}));

const quizCities = cities.filter((city) => city.quiz);

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** 26市を一巡するまで同じ市を出さないよう、シャッフルした出題待ちの列から順に取り出す */
function drawNext(queue: CityShape[], current: CityShape | null): [CityShape, CityShape[]] {
  let next = queue.length > 0 ? queue : shuffle(quizCities);
  // 一巡して並べ直したときに、直前と同じ市が続かないようにする
  if (next[0].code === current?.code) next = [...next.slice(1), next[0]];
  return [next[0], next.slice(1)];
}

const buttonClass = "bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2 sm:py-3 rounded-full font-bold hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 shadow-lg cursor-pointer";

export default function TamaMapQuiz() {
  // 出題はランダムなので、SSR とのハイドレーション不一致を避けるためスタート時に決める
  const [target, setTarget] = useState<CityShape | null>(null);
  const [queue, setQueue] = useState<CityShape[]>([]);
  const [wrongCodes, setWrongCodes] = useState<string[]>([]);
  const [isSolved, setIsSolved] = useState(false);

  const lastWrong = wrongCodes.length > 0 ? cities.find((city) => city.code === wrongCodes[wrongCodes.length - 1]) : undefined;

  const next = () => {
    const [nextTarget, nextQueue] = drawNext(queue, target);
    setTarget(nextTarget);
    setQueue(nextQueue);
    setWrongCodes([]);
    setIsSolved(false);
  };

  const judge = (city: CityShape) => {
    if (!target || isSolved || !city.quiz || wrongCodes.includes(city.code)) return;
    if (city.code === target.code) {
      setIsSolved(true);
    } else {
      setWrongCodes((prev) => [...prev, city.code]);
    }
  };

  const fillClass = (city: CityShape): string => {
    if (!city.quiz) return "fill-gray-200";
    if (isSolved && city.code === target?.code) return "fill-emerald-500";
    if (wrongCodes.includes(city.code)) return "fill-pearl-bush-300 cursor-not-allowed";
    if (target && !isSolved) return "fill-mischka-300 hover:fill-mischka-500 cursor-pointer";
    return "fill-mischka-300";
  };

  // 間違えた市と正解した市は、地図上に名前を表示する
  const labeledCodes = new Set([...wrongCodes, ...(isSolved && target ? [target.code] : [])]);

  // markuplint の JSX パーサーが svg 内の式に書いた要素を誤検出するため、要素の配列は JSX の外で作る
  const areas = cities.map((city) => <path key={city.code} d={city.path} className={`${fillClass(city)} stroke-white transition-colors duration-200`} strokeWidth={1.5} strokeLinejoin="round" onClick={() => judge(city)} />);
  const labels = cities
    .filter((city) => labeledCodes.has(city.code))
    .map((city) => (
      <text key={city.code} x={city.centroid[0]} y={city.centroid[1]} textAnchor="middle" dominantBaseline="central" className="fill-gray-900 text-[32px] sm:text-[24px] lg:text-[16px] font-bold pointer-events-none" stroke="white" strokeWidth={4} paintOrder="stroke">
        {city.name}
      </text>
    ));

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-tasman-100 px-4 py-4 sm:py-6 text-center">
        {!target && (
          <>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-2">この市はどこでしょう？</p>
            <p className="text-sm sm:text-base text-gray-600 mb-4">
              <span className="inline-block">多摩地区の26市から</span>
              <span className="inline-block">ランダムに出題します。</span>
              <br />
              <span className="inline-block">正解だと思う場所を</span>
              <span className="inline-block">地図でクリックしてください。</span>
            </p>
            <button type="button" onClick={next} className={buttonClass}>
              スタート
            </button>
          </>
        )}

        {target && (
          <>
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 mb-3">
              <span className="inline-block">「{target.name}」は</span>
              <span className="inline-block">どこでしょう？</span>
            </p>
            <div className="min-h-12 flex flex-wrap items-center justify-center gap-3" aria-live="polite">
              {isSolved ? (
                <>
                  <p className="text-lg sm:text-xl font-bold text-tasman-700">正解です！{wrongCodes.length === 0 ? "🎉" : ""}</p>
                  <button type="button" onClick={next} className={buttonClass}>
                    次の問題へ
                  </button>
                </>
              ) : lastWrong ? (
                <p className="text-lg sm:text-xl font-bold text-pearl-bush-700">
                  <span className="inline-block">残念！</span>
                  <span className="inline-block">そこは{lastWrong.name}です</span>
                </p>
              ) : (
                <p className="text-lg sm:text-xl font-bold text-gray-600">地図をクリックしてみてください</p>
              )}
            </div>
          </>
        )}
      </div>

      <div className="p-2 sm:p-4">
        <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="w-full h-auto max-h-[65vh] select-none" aria-label="東京都多摩地区の地図">
          {areas}
          {labels}
        </svg>
      </div>
    </div>
  );
}
