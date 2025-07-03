export type NavItem = {
  title: string;
  href: string;
  icon?: React.ReactNode;
  subItems?: NavItem[];
  badge?: string;
};

export enum Role {
  ADMIN = "ADMIN",
  USER = "USER"
}

export enum PaymentStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  REFUNDED = "REFUNDED",
  FAILED = "FAILED"
}

export type VirtualClassroom = {
  id: string;
  name: string;
  description: string;
  level: string;
  price: number;
  imageUrl?: string;
  isActive: boolean;
  adminId: string;
  admin?: User;
  enrollments?: VirtualClassroomEnrollment[];
  courses?: VirtualCourse[];
  createdAt: Date;
  updatedAt: Date;
};

export type VirtualClassroomEnrollment = {
  id: string;
  studentId: string;
  student?: User;
  classroomId: string;
  classroom?: VirtualClassroom;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  enrollmentDate: Date;
  completionPercent: number;
  isActive: boolean;
};

export type User = {
  id: string;
  name: string;
  email: string;
  imageUrl?: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
};

export type VirtualCourse = {
  id: string;
  title: string;
  description: string;
  content: CourseContent;
  order: number;
  isPublished: boolean;
  classroomId: string;
  classroom?: VirtualClassroom;
  createdAt: Date;
  updatedAt: Date;
  progress?: CourseProgress[];
};

export type CourseContent = {
  type: "video" | "slides" | "text";
  data: VideoContent | SlidesContent | TextContent;
};

export type VideoContent = {
  videoUrl: string;
  duration: number;
  thumbnailUrl?: string;
};

export type SlidesContent = {
  slides: Slide[];
};

export type Slide = {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
};

export type TextContent = {
  text: string;
};

export type CourseProgress = {
  id: string;
  userId: string;
  user?: User;
  courseId: string;
  course?: VirtualCourse;
  progress: ProgressData;
  completed: boolean;
  lastAccess: Date;
};

export type ProgressData = {
  currentPosition: number;
  timeSpent: number;
  completedSections: string[];
  quizScores?: Record<string, number>;
};

export type Assignment = {
  id: string;
  title: string;
  description: string;
  attachments?: AttachmentItem[];
  dueDate: Date;
  classroomId: string;
  classroom?: VirtualClassroom;
  createdAt: Date;
  updatedAt: Date;
  submissions?: AssignmentSubmission[];
};

export type AttachmentItem = {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
};

export type AssignmentSubmission = {
  id: string;
  content: string;
  attachments?: AttachmentItem[];
  grade?: number;
  feedback?: string;
  studentId: string;
  student?: User;
  assignmentId: string;
  assignment?: Assignment;
  submittedAt: Date;
  updatedAt: Date;
};

export type ChatMessage = {
  id: string;
  content: string;
  senderId: string;
  sender?: User;
  classroomId: string;
  classroom?: VirtualClassroom;
  sentAt: Date;
};

export type Announcement = {
  id: string;
  title: string;
  content: string;
  classroomId: string;
  classroom?: VirtualClassroom;
  createdAt: Date;
  updatedAt: Date;
  seenBy?: AnnouncementSeen[];
};

export type AnnouncementSeen = {
  id: string;
  userId: string;
  user?: User;
  announcementId: string;
  announcement?: Announcement;
  seenAt: Date;
};