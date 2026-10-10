import { NextResponse } from "next/server";

const USERNAME = "insane_007";

// Star tier boundaries (CodeChef ELO-based system)
function getStars(rating: number): number {
    if (rating < 1400) return 1;
    if (rating < 1600) return 2;
    if (rating < 1800) return 3;
    if (rating < 2000) return 4;
    if (rating < 2200) return 5;
    if (rating < 2500) return 6;
    return 7;
}

export async function GET() {
    try {
        // Scrape the CodeChef profile page directly — no third-party API, always fresh
        const profileRes = await fetch(`https://www.codechef.com/users/${USERNAME}`, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.5",
                "Cache-Control": "no-cache",
            },
            cache: "no-store", // Always fetch fresh — no Next.js caching
        });

        if (!profileRes.ok) {
            throw new Error(`CodeChef profile returned ${profileRes.status}`);
        }

        const html = await profileRes.text();

        // ── Extract embedded Drupal settings JSON ──────────────────────────────
        // CodeChef embeds full contest history as: jQuery.extend(Drupal.settings, {...})
        const drupalMatch = html.match(/jQuery\.extend\(Drupal\.settings,\s*(\{[\s\S]*?\})\);/);
        if (!drupalMatch) throw new Error("Could not find Drupal settings in page");

        const settings = JSON.parse(drupalMatch[1]);
        const allRatings: Array<{
            code: string;
            name: string;
            rating: string;
            rank: string;
            end_date: string;
            color: string;
        }> = settings?.date_versus_rating?.all ?? [];

        if (allRatings.length === 0) throw new Error("No rating history found");

        // ── Derive stats from rating history ───────────────────────────────────
        const ratingHistory = allRatings.map((entry) => ({
            contestName: entry.name || entry.code || "Contest",
            rating: parseInt(entry.rating || "0"),
            rank: parseInt(entry.rank || "0"),
            timestamp: entry.end_date
                ? new Date(entry.end_date).getTime() / 1000
                : Date.now() / 1000,
        }));

        const latestEntry = allRatings[allRatings.length - 1];
        const currentRating = parseInt(latestEntry.rating);
        const highestRating = Math.max(...allRatings.map((e) => parseInt(e.rating)));
        const stars = getStars(currentRating);

        // ── Extract global rank from inline HTML ───────────────────────────────
        const globalRankMatch = html.match(/<strong class='global-rank'>(\d+)<\/strong>/);
        const globalRank = globalRankMatch ? parseInt(globalRankMatch[1]) : parseInt(latestEntry.rank);

        // ── Extract country rank ───────────────────────────────────────────────
        const countryRankMatch = html.match(/<strong class='country-rank'>(\d+)<\/strong>/);
        const countryRank = countryRankMatch ? parseInt(countryRankMatch[1]) : 150;

        return NextResponse.json(
            {
                username: USERNAME,
                currentRating,
                highestRating,
                stars,
                globalRank,
                countryRank,
                contestsParticipated: ratingHistory.length,
                ratingHistory,
                lastUpdated: new Date().toISOString(),
            },
            {
                headers: {
                    // Allow frontend to show fresh data; don't cache in CDN/browser
                    "Cache-Control": "no-store, no-cache, must-revalidate",
                },
            }
        );
    } catch (error) {
        console.error("CodeChef API error:", error);
        // Return last-known-good fallback so the UI never breaks
        return NextResponse.json(
            {
                username: USERNAME,
                currentRating: 1866,
                highestRating: 1866,
                stars: 4,
                globalRank: 195,
                countryRank: 150,
                contestsParticipated: 38,
                ratingHistory: [],
                lastUpdated: null,
                error: "Could not fetch live data",
            },
            {
                status: 200,
                headers: { "Cache-Control": "no-store" },
            }
        );
    }
}
