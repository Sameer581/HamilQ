export interface Job {
  id: number;
  title: string;
  description: string;
  location: string;
  requiredSkills: string;
  active: boolean;
  postedAt: string;
  postedByName: string;
}

export interface JobPostRequest {
  title: string;
  description: string;
  location: string;
  requiredSkills: string;
}
