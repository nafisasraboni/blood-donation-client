export type Role = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  role: Role;
  status: UserStatus;
}

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  role: Role;
  status: UserStatus;
  createdAt?: string;
}

export interface DonationRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: RequestStatus;
  donorId?: string;
  donorName?: string;
  donorEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PublicDonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
}

export interface FundingRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  amount: number;
  currency: string;
  tranId: string;
  status: "pending" | "success" | "failed" | "canceled";
  paymentMethod?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface DonorSearchResult {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export interface ChartPoint {
  label: string;
  count: number;
}

export interface PlatformStats {
  totalDonors: number;
  totalFunding: number;
  totalRequests: number;
  chart: {
    daily: ChartPoint[];
    weekly: ChartPoint[];
    monthly: ChartPoint[];
  };
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page?: number;
  limit?: number;
}
