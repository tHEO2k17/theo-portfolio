import { profile } from "./content/profile";

export const SITE_URL = "https://theopaintsil.online";
export const SITE_NAME = "Theophilus Paintsil";
/** The home page address, as the Person and WebSite entities give it. */
export const HOME_URL = `${SITE_URL}/`;
export const SITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/#person`;

/** schema.org jobTitle is the job title alone; specialisations go in knowsAbout. */
export const PERSON_JOB_TITLE = profile.title;

export const PERSON_SAME_AS = [
  "https://linkedin.com/in/theopaintsil",
  "https://github.com/tHEO2k17",
] as const;

export const PERSON_DESCRIPTION = profile.description;

export const WEBSITE_DESCRIPTION =
  "Work, experience, security practice and writing by Theophilus Paintsil, a senior software engineer developing deeper expertise in application security and DevSecOps.";
