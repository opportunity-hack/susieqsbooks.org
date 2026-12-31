import { describe, it, expect } from "vitest";
import { render, screen } from "@/test-utils/render";
import FundraiserIdeas from "../school-fundraiser-ideas/page";
import ResourcesIndex from "../page";
import ColoringBookFundraiserGuide from "../coloring-book-fundraiser/page";

const STATE_LINKS = [
  ["Maryland", "/locations/maryland"],
  ["Connecticut", "/locations/connecticut"],
  ["Texas", "/locations/texas"],
];

describe("internal links to state pages", () => {
  it.each([
    ["fundraiser ideas guide", FundraiserIdeas],
    ["resources hub", ResourcesIndex],
  ])("%s links to the top state pages", (name, Page) => {
    render(<Page />);
    for (const [state, href] of STATE_LINKS) {
      const links = screen.getAllByRole("link", {
        name: new RegExp(`coloring book fundraiser in ${state}`, "i"),
      });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute("href", href);
      }
    }
  });

  it("coloring book guide lists Maryland in its by-state list", () => {
    render(<ColoringBookFundraiserGuide />);
    const links = screen.getAllByRole("link", {
      name: /coloring book fundraiser in maryland/i,
    });
    expect(links.length).toBe(1);
    expect(links[0]).toHaveAttribute("href", "/locations/maryland");
  });

  // California and Pennsylvania sat at zero Search Console impressions in
  // the Dec 14, 2026 check; the ideas guide closing paragraph links to
  // them so Google has a crawl path beyond the sitemap.
  it("fundraiser ideas guide links to California and Pennsylvania", () => {
    render(<FundraiserIdeas />);
    for (const [state, href] of [
      ["California", "/locations/california"],
      ["Pennsylvania", "/locations/pennsylvania"],
    ]) {
      const links = screen.getAllByRole("link", {
        name: new RegExp(`coloring book fundraiser in ${state}`, "i"),
      });
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) {
        expect(link).toHaveAttribute("href", href);
      }
    }
  });

  // "fundraising ideas for low income schools" jumped from 1 to 7 Search
  // Console impressions in the Dec 28, 2026 check (position 25.4, 0
  // clicks, 100% United States), so the ideas guide gained a section and
  // FAQ entry aimed at that query.
  it("fundraiser ideas guide has a low-income schools section with sponsor and guide links", () => {
    render(<FundraiserIdeas />);
    const heading = screen.getByRole("heading", {
      name: /fundraising ideas for low-income schools/i,
    });

    // Collect the elements between this heading and the next H2 so the
    // link assertions cover this section, not the rest of the guide.
    const sectionLinks = [];
    let node = heading.nextElementSibling;
    while (node && node.tagName !== "H2") {
      sectionLinks.push(...node.querySelectorAll("a"));
      node = node.nextElementSibling;
    }
    const hrefs = sectionLinks.map((link) => link.getAttribute("href"));
    expect(hrefs).toContain("/resources/find-local-sponsors");
    expect(hrefs).toContain("/resources/coloring-book-fundraiser");
    expect(heading.parentElement.textContent).toMatch(
      /no upfront cost and no required purchases from families/i
    );
    expect(heading.parentElement.textContent).toMatch(
      /local sponsors cover printing, so the school pays nothing/i
    );
  });

  it("fundraiser ideas guide FAQ covers low-income schools", () => {
    const { container } = render(<FundraiserIdeas />);
    expect(
      screen.getByText(
        "What are good fundraising ideas for low-income schools?"
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(/avoid order-form sales/i)
    ).toBeInTheDocument();
    // The FAQ array auto-mirrors into FAQPage JSON-LD, so the question
    // appears in the structured data as well as the visible FAQ.
    const jsonLd = container.querySelector(
      'script[type="application/ld+json"]'
    );
    expect(jsonLd).not.toBeNull();
    expect(jsonLd.textContent).toContain(
      "What are good fundraising ideas for low-income schools?"
    );
  });
});
