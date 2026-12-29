import { getAggregatedSummary } from "../src/lib/integrations/providers";

export interface Env {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
  AI_RELAYS_CONFIG?: string;
  LASTFM_API_KEY?: string;
  LASTFM_USERNAME?: string;
  GITHUB_TOKEN?: string;
  GITHUB_USERNAME?: string;
  WAKATIME_API_KEY?: string;
  NEODB_ACCESS_TOKEN?: string;
}

const SUMMARY_CACHE_CONTROL = "public, s-maxage=1800, stale-while-revalidate=86400";

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const isSummaryPath =
      url.pathname === "/api/summary" || url.pathname === "/api/summary/";

    if (isSummaryPath && (request.method === "GET" || request.method === "HEAD")) {
      const data = await getAggregatedSummary({
        AI_RELAYS_CONFIG: env.AI_RELAYS_CONFIG,
        LASTFM_API_KEY: env.LASTFM_API_KEY,
        LASTFM_USERNAME: env.LASTFM_USERNAME,
        GITHUB_TOKEN: env.GITHUB_TOKEN,
        GITHUB_USERNAME: env.GITHUB_USERNAME,
        WAKATIME_API_KEY: env.WAKATIME_API_KEY,
        NEODB_ACCESS_TOKEN: env.NEODB_ACCESS_TOKEN,
      });

      const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": SUMMARY_CACHE_CONTROL,
      };

      if (request.method === "HEAD") {
        return new Response(null, { status: 200, headers });
      }

      return new Response(JSON.stringify(data), { status: 200, headers });
    }

    if (isSummaryPath) {
      return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
        status: 405,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Allow: "GET, HEAD",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};

export default worker;
