import { MOCK_NEWS } from '../data/index';
import { FEATURED_VIDEOS, ACCORDION_AD } from '../mocks/accordionPanels';
import type { NewsItem } from '../types';
import { apiGet, type ApiRequestOptions } from './client';
import { USE_MOCK_API } from './config';
import type { FeaturedAd, FeaturedVideo } from '../mocks/accordionPanels';
import { assertApiData, isFeaturedAd, isFeaturedVideo, isNewsItems } from './validators';

export type { FeaturedVideo, FeaturedAd } from '../mocks/accordionPanels';

// Mock 編輯台手動置頂順序；真實後端由 CMS 設定並透過 GET /api/home/editor-picks 回傳
const MOCK_EDITOR_PICK_IDS = [1, 2, 7, 8, 97] as const;

// GET /api/home/editor-picks
export async function getEditorPicks(options?: ApiRequestOptions): Promise<NewsItem[]> {
  if (!USE_MOCK_API) {
    return assertApiData(
      await apiGet<unknown>('/api/home/editor-picks', options),
      isNewsItems,
      '編輯精選',
    );
  }
  const byId = new Map(MOCK_NEWS.map((item) => [item.id, item]));
  return MOCK_EDITOR_PICK_IDS.map((id) => byId.get(id)).filter((item): item is NewsItem => Boolean(item));
}

// GET /api/home/featured-videos
export async function getFeaturedVideos(options?: ApiRequestOptions): Promise<FeaturedVideo[]> {
  return USE_MOCK_API ? FEATURED_VIDEOS : assertApiData(
    await apiGet<unknown>('/api/home/featured-videos', options),
    (value): value is FeaturedVideo[] => Array.isArray(value) && value.every(isFeaturedVideo),
    '首頁影片',
  );
}

// GET /api/home/accordion-ad
export async function getAccordionAd(options?: ApiRequestOptions): Promise<FeaturedAd> {
  return USE_MOCK_API ? ACCORDION_AD : assertApiData(await apiGet<unknown>('/api/home/accordion-ad', options), isFeaturedAd, '首頁廣告');
}
