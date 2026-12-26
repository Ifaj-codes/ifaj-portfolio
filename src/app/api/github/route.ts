import { NextResponse } from "next/server";

interface GithubPayload {
  username: string;
  publicRepos: number;
  followers: number;
  topLanguages: string[];
  recentRepos: Array<{
    name: string;
    description: string;
    language: string;
    stars: number;
    url: string;
    updatedAt: string;
  }>;
  cachedAt: string;
}

let cachedPayload: { data: GithubPayload; expiresAt: number } | null = null;

export async function GET() {
  const now = Date.now();
  if (cachedPayload && now < cachedPayload.expiresAt) {
    return NextResponse.json(cachedPayload.data);
  }

  try {
    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "IfajPortfolio/1.0 (https://ifaj-portfolio.vercel.app)",
    };

    const [userRes, reposRes] = await Promise.all([
      fetch("https://api.github.com/users/Ifaj-codes", {
        headers,
        signal: AbortSignal.timeout(4500),
      }),
      fetch("https://api.github.com/users/Ifaj-codes/repos?sort=pushed&per_page=8", {
        headers,
        signal: AbortSignal.timeout(4500),
      }),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      throw new Error(`GitHub status ${userRes.status}/${reposRes.status}`);
    }

    const userJson = (await userRes.json()) as {
      login?: string;
      public_repos?: number;
      followers?: number;
    };
    const reposJson = (await reposRes.json()) as Array<{
      name?: string;
      description?: string | null;
      language?: string | null;
      stargazers_count?: number;
      html_url?: string;
      pushed_at?: string;
      fork?: boolean;
    }>;

    const owned = reposJson.filter((r) => !r.fork);
    const langCounts = new Map<string, number>();
    for (const r of owned) {
      if (r.language) {
        langCounts.set(r.language, (langCounts.get(r.language) ?? 0) + 1);
      }
    }
    const topLanguages = [...langCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([lang]) => lang);

    const payload: GithubPayload = {
      username: userJson.login ?? "Ifaj-codes",
      publicRepos: userJson.public_repos ?? owned.length,
      followers: userJson.followers ?? 0,
      topLanguages,
      recentRepos: owned.slice(0, 3).map((r) => ({
        name: r.name ?? "repo",
        description: r.description ?? "Active repository",
        language: r.language ?? "Code",
        stars: r.stargazers_count ?? 0,
        url: r.html_url ?? "https://github.com/Ifaj-codes",
        updatedAt: r.pushed_at ? r.pushed_at.slice(0, 10) : "",
      })),
      cachedAt: new Date(now).toISOString(),
    };

    cachedPayload = { data: payload, expiresAt: now + 30 * 60 * 1000 };
    return NextResponse.json(payload);
  } catch {
    // Serve stale cache if GitHub rate-limits, otherwise clean honest summary
    if (cachedPayload) {
      return NextResponse.json(cachedPayload.data);
    }
    return NextResponse.json({
      username: "Ifaj-codes",
      publicRepos: 0,
      followers: 0,
      topLanguages: ["TypeScript", "JavaScript", "Python"],
      recentRepos: [],
      cachedAt: new Date(now).toISOString(),
      unavailable: true,
    });
  }
}
