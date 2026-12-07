/** The enquiry choices, kept apart from the schema so the form does not load the validator until it is used. */
export const enquiryTypes = ["job", "freelance", "collaboration", "other"] as const;

export const enquiryLabels: Record<(typeof enquiryTypes)[number], string> = {
  job: "Job or internship",
  freelance: "Freelance project",
  collaboration: "Collaboration",
  other: "Something else",
};
