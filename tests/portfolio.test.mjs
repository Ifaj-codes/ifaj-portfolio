import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { CERTIFICATES, EDUCATION, PROFILE, PROJECTS, SKILL_GROUPS } from "../src/data/portfolio.ts";
import { TOUR_CHAPTERS } from "../src/components/room/tourWaypoints.ts";
import sitemap from "../src/app/sitemap.ts";
import robots from "../src/app/robots.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("portfolio metadata and assets exist on disk", () => {
  assert.equal(PROFILE.name, "Nesar Uddin Ifaj");
  assert.ok(PROFILE.email.includes("@"));
  assert.ok(PROFILE.github.startsWith("https://github.com/"));
  assert.ok(PROJECTS.length >= 6);
  assert.ok(SKILL_GROUPS.length >= 3);
  assert.ok(EDUCATION.length >= 3);

  const slugs = new Set();
  for (const project of PROJECTS) {
    assert.ok(!slugs.has(project.slug), `Duplicate slug: ${project.slug}`);
    slugs.add(project.slug);
    assert.ok(project.repoUrl.startsWith("https://"), `Invalid repoUrl: ${project.slug}`);
    assert.ok(project.highlights.length > 0, `Missing highlights: ${project.slug}`);
    assert.ok(project.stack.length > 0, `Missing stack: ${project.slug}`);
    assert.ok(
      !project.repoUrl.includes("B14-"),
      `Bootcamp assignment repo prefix should not be showcased: ${project.repoUrl}`,
    );
    assert.ok(
      Array.isArray(project.architectureFlow) && project.architectureFlow.length >= 3,
      `Missing architectureFlow topology nodes: ${project.slug}`,
    );
    if (project.liveUrl) {
      assert.ok(project.liveUrl.startsWith("https://"), `Invalid liveUrl: ${project.slug}`);
    }
    if (project.previewImage) {
      const imgPath = path.join(ROOT, "public", project.previewImage.replace(/^\//, ""));
      assert.ok(fs.existsSync(imgPath), `Missing preview image: ${imgPath}`);
    }
  }

  for (const cert of CERTIFICATES) {
    const certPath = path.join(ROOT, "public", cert.assetUrl.replace(/^\//, ""));
    assert.ok(fs.existsSync(certPath), `Missing certificate asset: ${certPath}`);
  }

  assert.ok(fs.existsSync(path.join(ROOT, "public", "og-cover.png")), "Missing public/og-cover.png");
  assert.ok(
    fs.existsSync(path.join(ROOT, "public", "Nesar_Uddin_Ifaj_CV.pdf")),
    "Missing public/Nesar_Uddin_Ifaj_CV.pdf",
  );
});

test("featured full-stack flagships include KrishiHaat, ZenSpace, and FixMate", () => {
  const featuredSlugs = new Set(PROJECTS.filter((p) => p.featured).map((p) => p.slug));
  assert.ok(featuredSlugs.has("krishihaat"));
  assert.ok(featuredSlugs.has("zenspace"));
  assert.ok(featuredSlugs.has("fixmate"));
});

test("3D guided tour spans night, day view, and 2D continuation", () => {
  assert.equal(TOUR_CHAPTERS.length, 8);
  const themes = new Set(TOUR_CHAPTERS.map((ch) => ch.theme));
  assert.ok(themes.has("night"));
  assert.ok(themes.has("day"));

  const finalChapter = TOUR_CHAPTERS[TOUR_CHAPTERS.length - 1];
  assert.equal(finalChapter.orbit360, true);
  assert.equal(finalChapter.actionMode?.switchTo2DTour, true);
});

test("SEO sitemap and robots routes return valid entries", () => {
  const entries = sitemap();
  const urls = entries.map((e) => e.url);
  assert.ok(urls.includes("https://ifaj-portfolio.vercel.app"));
  assert.ok(urls.includes("https://ifaj-portfolio.vercel.app/?mode=2d"));
  assert.ok(urls.includes("https://ifaj-portfolio.vercel.app/cv"));

  const robotsCfg = robots();
  assert.equal(robotsCfg.sitemap, "https://ifaj-portfolio.vercel.app/sitemap.xml");
});
