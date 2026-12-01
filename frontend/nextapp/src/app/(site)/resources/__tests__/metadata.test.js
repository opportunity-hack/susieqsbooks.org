import { describe, it, expect } from "vitest";
import { render, screen } from "@/test-utils/render";
import ColoringBookFundraiserGuide, {
  metadata as coloringBookMetadata,
} from "../coloring-book-fundraiser/page";
import { metadata as ideasMetadata } from "../school-fundraiser-ideas/page";

describe("resource guide metadata", () => {
  it.each([
    ["coloring-book-fundraiser", coloringBookMetadata],
    ["school-fundraiser-ideas", ideasMetadata],
  ])("%s keeps its description within SERP length", (slug, meta) => {
    expect(meta.description.length).toBeLessThanOrEqual(155);
    expect(meta.alternates.canonical).toBe(`/resources/${slug}`);
  });

  it("ends each description with a direct call to action", () => {
    expect(coloringBookMetadata.description).toMatch(
      /start your book today\.$/i,
    );
    expect(ideasMetadata.description).toMatch(/pick one and start\.$/i);
  });

  it("retitles the ideas guide for the easy, no-selling queries", () => {
    expect(ideasMetadata.title).toBe(
      "Easy School Fundraiser Ideas With No Selling",
    );
    expect(ideasMetadata.title.length).toBeLessThanOrEqual(60);
    expect(ideasMetadata.description).toBe(
      "Easy school fundraisers with no selling: auctions, yearbooks, " +
        "and coloring book fundraisers. Pick one and start.",
    );
    expect(ideasMetadata.description.length).toBeLessThanOrEqual(155);
  });
});

describe("coloring book guide catalog comparison section", () => {
  it("shows the catalog and magazine comparison section", () => {
    render(<ColoringBookFundraiserGuide />);
    expect(
      screen.getByRole("heading", {
        name: /coloring books vs catalog and magazine fundraisers/i,
      }),
    ).toBeInTheDocument();
  });
});
