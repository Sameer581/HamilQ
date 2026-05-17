export type ApplicationStatus = 'APPLIED' | 'SHORTLISTED' | 'REJECTED' | 'HIRED';

export interface Score {
  id: number;
  matchScore: number;
  matchedSkills: string;
  missingSkills: string;
  scoredAt: string;
}

export interface Application {
  id: number;
  jobId: number;
  jobTitle: string;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  status: ApplicationStatus;
  appliedAt: string;
  score?: Score;
}
