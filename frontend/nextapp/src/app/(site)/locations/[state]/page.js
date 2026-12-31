import { notFound } from "next/navigation";
import StateFeelerB from "@/components/state-feeler/StateFeelerB";
import { FEELER_STATES, getStateBySlug } from "@/data/states";

// One static page per state we do not serve yet. These are demand probes:
// they rank for "<state> school fundraiser" searches, and GA4 page views
// plus on-page form submits (school_request_submitted) tell us which
// states to expand into first. Michigan is excluded (dedicated page
// exists). Every state renders the offer-first page with the short form:
// it was variant B in the Oct-Dec 2026 A/B test, which ended with zero
// conversions in either arm, so the split was retired and B rolled out
// everywhere. See src/data/states.js.
export function generateStaticParams() {
  return FEELER_STATES.map((state) => ({ state: state.slug }));
}

export async function generateMetadata({ params }) {
  const state = getStateBySlug(params.state);
  if (!state) return {};
  // Maryland only: the Nov 16 Search Console check showed the single query
  // "fundraising printing st michaels md" driving all of Maryland's
  // impressions (131 of 132), while the old title named neither St. Michaels
  // nor printing. This override names both. It changes metadata only: the
  // variant B page structure and form are untouched. A/B note: this is a
  // Maryland-only change made Nov 19, 2026, so the Dec 12 formal read
  // should flag or exclude Maryland's post-change data.
  if (state.slug === "maryland") {
    return {
      title: "Maryland Coloring Book Fundraiser - St. Michaels Printing",
      description:
        "Bring a free coloring book fundraiser to Maryland schools. " +
        "Student art becomes a printed book in St. Michaels, funded by local sponsors. " +
        "Add your school.",
      alternates: { canonical: "/locations/maryland" },
    };
  }
  return {
    title: `${state.name} School Coloring Book Fundraiser`,
    description:
      `Bring a free coloring book fundraiser to ${state.name} schools. ` +
      `Student drawings become a printed book, funded by local sponsors. ` +
      `Add your school.`,
    alternates: { canonical: `/locations/${state.slug}` },
  };
}

export default function StateFeelerPage({ params }) {
  const state = getStateBySlug(params.state);
  if (!state) notFound();

  return <StateFeelerB state={state} />;
}
