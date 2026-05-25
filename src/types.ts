export interface Job {
  jobTitle: string;
  company: string;
  location: string;
  source: string;
  url: string;
  description: string;
  salary: string;
  datePosted: string;
  keySkills: string[];
  matchScore: number;
  matchReason: string;
  isVerified: boolean;
  companyType: string;
}

export interface Citation {
  title: string;
  url: string;
}

export interface SearchParams {
  query: string;
  location: string;
  source: string;
  jobType: string;
  experienceLevel: string;
  userProfile: string;
}
