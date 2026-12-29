export interface AdminProfileState {
  fullName: string;
  email: string;
  phoneNumber: string;
  role: "Administrator" | "Super Admin" | "Moderator";
  bio: string;
  avatarUrl: string;
  twoFactorEnabled: boolean;
  loginAlertsEnabled?: boolean;
  accountStatus: "Active" | "Suspended";
  lastLoginAt: string;
}

export interface SecurityActivityItem {
  id: string;
  type: "login" | "password" | "twofactor";
  title: string;
  subtitle: string;
  timestamp: string;
  badge: string;
}
