import type { Metadata } from "next";

import TamaMapQuiz from "@/components/tama-map-quiz";
import { BASE_URL } from "@/constants";

export const metadata: Metadata = {
  title: "多摩地区 地図クイズ",
  description: "出題された市は地図のどこ？東京都多摩地区の26市の場所を当てる地図クイズです。",
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "トップ",
      item: BASE_URL,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "多摩地区 地図クイズ",
      item: `${BASE_URL}/games/tama-map-quiz`,
    },
  ],
};

export default function QuizPage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <section id="top" className="py-12 sm:py-16 bg-gradient-to-br from-pearl-bush-50 to-mischka-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 text-center">多摩地区 地図クイズ</h1>
          <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto mb-8 sm:mb-12 text-center leading-relaxed">
            <span className="inline-block">出題された市は</span>
            <span className="inline-block">地図のどこにあるでしょう？</span>
            <span className="inline-block">多摩地区の26市、</span>
            <span className="inline-block">いくつわかりますか？</span>
          </p>

          <TamaMapQuiz />

          <p className="text-xs text-gray-500 mt-6 text-center leading-relaxed">
            <span className="inline-block">出典：「国土数値情報（行政区域データ）」</span>
            <span className="inline-block">（国土交通省）</span>
            <span className="inline-block">
              （
              <a href="https://nlftp.mlit.go.jp/ksj/" className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">
                https://nlftp.mlit.go.jp/ksj/
              </a>
              ）を加工して作成
            </span>
          </p>
        </div>
      </section>
    </main>
  );
}
