import type { Article } from "@/types/article";
import { library } from "./library";

/**
 * Every published article. Each one lives in ./library as typed data;
 * see ./authoring for the helpers and the house rules for content.
 */
export const articles: Article[] = library;
