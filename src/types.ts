export type IssueStatus = 'Reported' | 'Verified' | 'Assigned' | 'In Progress' | 'Resolved';
export type IssuePriority = 'Low' | 'Medium' | 'High';

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  commentText: string;
  createdDate: string;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  image: string; // Base64 or placeholder URL
  latitude: number;
  longitude: number;
  aiCategory: string;
  aiPriority: IssuePriority;
  aiDepartment: string;
  aiImpactScore: number;
  aiImpactReason?: string;
  aiSummary: string;
  status: IssueStatus;
  userId: string;
  userName: string;
  userEmail: string;
  createdDate: string;
  upvotes: string[]; // List of userIds who upvoted
  verifications: string[]; // List of userIds who verified this issue
  comments: Comment[];
  assignedWorkerId?: string;
  assignedWorkerName?: string;
  assignmentTimestamp?: string;
  beforeRepairPhoto?: string;
  afterRepairPhoto?: string;
  completionPhoto?: string;
  completionNotes?: string;
  duplicateConfidence?: number;
  isDuplicate?: boolean;
  duplicateOfId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'Citizen' | 'Admin' | 'Worker';
  points: number;
  badges: string[];
}
