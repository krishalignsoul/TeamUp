export type MatchStatus = "Open" | "Filling Fast" | "Completed";

export interface MatchItem {
  id: string;
  title: string;
  sport: string;
  dateTime: string;
  location: string;
  playersJoined: number;
  maxPlayers: number;
  status: MatchStatus;
  imageUrl: string;
}

export interface TurfItem {
  id: string;
  name: string;
  location: string;
  address: string;
  sports: string[];
  pricePerHour: number;
  currency: string;
  rating: number;
  reviewCount: number;
  facilities: string[];
  imageUrl: string;
  description: string;
  timings: string;
  surfaceType: string;
}

export type TournamentStatus = "Upcoming" | "Open Soon" | "Featured";

export interface TournamentItem {
  id: string;
  name: string;
  sport: string;
  date: string;
  location: string;
  entryFee: string;
  prizeInfo: string;
  status: TournamentStatus;
  imageUrl: string;
}

export interface ReviewItem {
  id: string;
  playerName: string;
  role: string;
  sport: string;
  rating: number;
  review: string;
  avatarUrl: string;
  isSample: boolean;
}

export interface FAQItemData {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  coverImage: string;
  publishedAt: string;
  author: string;
  readTime: string;
  category: string;
  content: string[];
}

export interface CompanyInfoData {
  companyName: string;
  contactNumber: string;
  email: string;
  officeAddress: string;
  workingDays: string;
  workingHours: string;
  notice: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  isPlaceholder: boolean;
}

export interface HistoryMilestone {
  id: string;
  phase: string;
  title: string;
  description: string;
  isFutureGoal?: boolean;
}

export interface SocialLinkItem {
  id: "instagram" | "twitter";
  name: string;
  url: string | null;
  statusLabel: string;
}
