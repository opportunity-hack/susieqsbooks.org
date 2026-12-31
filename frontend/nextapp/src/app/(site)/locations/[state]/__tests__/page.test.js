import { describe, it, expect } from "vitest";
import { render, screen } from "@/test-utils/render";
import StateFeelerPage, {
  generateMetadata,
  generateStaticParams,
} from "../page";
import { FEELER_STATES } from "@/data/states";

describe("state feeler page metadata", () => {
  it("generates one static param per feeler state", () => {
    const params = generateStaticParams();
    expect(params).toHaveLength(FEELER_STATES.length);
    expect(params.map((p) => p.state)).toContain("texas");
    expect(params.map((p) => p.state)).not.toContain("michigan");
  });

  it("keeps every description within SERP length and canonical on the state path", async () => {
    for (const state of FEELER_STATES) {
      const meta = await generateMetadata({ params: { state: state.slug } });
      expect(meta.title).toContain(state.name);
      expect(meta.description.length).toBeLessThanOrEqual(160);
      expect(meta.alternates.canonical).toBe(`/locations/${state.slug}`);
    }
  });

  it("returns empty metadata for unknown slugs", async () => {
    expect(await generateMetadata({ params: { state: "narnia" } })).toEqual({});
  });
});

describe("Maryland metadata override", () => {
  it("titles the Maryland page for the St. Michaels printing query", async () => {
    const meta = await generateMetadata({ params: { state: "maryland" } });
    expect(meta.title).toBe(
      "Maryland Coloring Book Fundraiser - St. Michaels Printing",
    );
    expect(meta.title.length).toBeLessThanOrEqual(60);
    expect(meta.description).toMatch(/st\. michaels/i);
    expect(meta.description).toMatch(/printed book/i);
    expect(meta.description.length).toBeLessThanOrEqual(155);
    expect(meta.alternates.canonical).toBe("/locations/maryland");
  });

  it("leaves other states on the unchanged template (Texas)", async () => {
    const meta = await generateMetadata({ params: { state: "texas" } });
    expect(meta.title).toBe("Texas School Coloring Book Fundraiser");
    expect(meta.description).toBe(
      "Bring a free coloring book fundraiser to Texas schools. " +
        "Student drawings become a printed book, funded by local sponsors. " +
        "Add your school.",
    );
  });
});

describe("Maryland St. Michaels section", () => {
  it("shows the fundraising printing section on the Maryland page", () => {
    render(<StateFeelerPage params={{ state: "maryland" }} />);
    expect(
      screen.getByRole("heading", {
        name: /fundraising printing in st\. michaels, md/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/talbot county/i)).toBeInTheDocument();
    // Maryland renders the offer-first page with the form, like every state.
    expect(
      screen.getByRole("button", { name: "Count us in" }),
    ).toBeInTheDocument();
  });

  it("does not show the section on other states (Texas)", () => {
    render(<StateFeelerPage params={{ state: "texas" }} />);
    expect(
      screen.queryByRole("heading", {
        name: /fundraising printing in st\. michaels/i,
      }),
    ).not.toBeInTheDocument();
  });
});

describe("offer-first page on every state", () => {
  it("renders the simple offer-first page with the form (Texas)", () => {
    render(<StateFeelerPage params={{ state: "texas" }} />);
    expect(
      screen.getByRole("heading", {
        name: /free coloring book fundraiser for texas schools/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Count us in" }),
    ).toBeInTheDocument();
  });

  // California and DC were variant A in the Oct-Dec 2026 A/B test; the
  // Dec 2026 rollout put every state on the offer-first page.
  it("renders the form for formerly variant A states (California)", () => {
    render(<StateFeelerPage params={{ state: "california" }} />);
    expect(
      screen.getByRole("heading", {
        name: /free coloring book fundraiser for california schools/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Count us in" }),
    ).toBeInTheDocument();
  });

  it("renders the form for the District of Columbia", () => {
    render(<StateFeelerPage params={{ state: "district-of-columbia" }} />);
    expect(
      screen.getByRole("heading", {
        name: /free coloring book fundraiser for district of columbia schools/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Count us in" }),
    ).toBeInTheDocument();
  });
});

describe("Arizona metro Phoenix section", () => {
  it("shows the active-state section and Phoenix link, without the new-state intro", () => {
    const { container } = render(
      <StateFeelerPage params={{ state: "arizona" }} />,
    );
    expect(
      screen.getByRole("heading", {
        name: /already live in metro phoenix/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /phoenix-area page/i }),
    ).toHaveAttribute("href", "/locations/phoenix");
    expect(container.textContent).not.toContain("We are new in Arizona");
    expect(container.textContent).not.toContain(
      "When enough Arizona schools join",
    );
    expect(
      screen.getByRole("button", { name: "Count us in" }),
    ).toBeInTheDocument();
  });

  it("keeps the new-state intro and no Arizona section on other states (California)", () => {
    const { container } = render(
      <StateFeelerPage params={{ state: "california" }} />,
    );
    expect(container.textContent).toContain("We are new in California");
    expect(
      screen.queryByRole("heading", {
        name: /already live in metro phoenix/i,
      }),
    ).not.toBeInTheDocument();
  });
});
