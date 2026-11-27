import { apiClient } from "@/api/client";

export type Role = "admin" | "user";
export type UserStatus = "pending" | "active" | "deactivated";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  status: UserStatus;
  isActive: boolean;
  inviteExpiresAt: string | null;
}

export interface InvitationResult {
  user: User;
  invitationSent: boolean;
}

export interface InviteInput {
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
}

class UsersApi {
  list(): Promise<User[]> {
    return apiClient.get("/users").then((response: { data: User[] }) => response.data);
  }

  invite(input: InviteInput): Promise<InvitationResult> {
    return apiClient
      .post("/users/invitations", input)
      .then((response: { data: InvitationResult }) => response.data);
  }

  resendInvitation(id: string): Promise<InvitationResult> {
    return apiClient
      .post(`/users/${id}/invitation/resend`)
      .then((response: { data: InvitationResult }) => response.data);
  }

  revokeInvitation(id: string): Promise<void> {
    return apiClient.delete(`/users/${id}/invitation`).then(() => undefined);
  }

  update(id: string, changes: { role?: Role; isActive?: boolean }): Promise<User> {
    return apiClient
      .patch(`/users/${id}`, changes)
      .then((response: { data: User }) => response.data);
  }
}

export const usersApi = new UsersApi();
