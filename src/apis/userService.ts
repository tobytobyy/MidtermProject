import axiosClient from '../apis/axiosClient';

export type User = {
  _id: string;
  email: string;
  username: string;
  image?: string;
};

export type ApiError = { message?: string };

/**
 * Centralizes **all** API + data-handling for Users
 */
const UserService = {
  async getUsers(signal?: AbortSignal): Promise<User[]> {
    const resp = await axiosClient.get<User[]>('/users', { signal });
    return Array.isArray(resp.data) ? resp.data : [];
  },

  async getCurrentUser(): Promise<User | null> {
    const resp = await axiosClient.get('/auth/me');
    const data = resp.data;
    if (!data) return null;
    // map backend _id to id if necessary
    return data._id ? data : data;
  },

  async uploadAvatar(id: string, form: FormData): Promise<User> {
    const resp = await axiosClient.put<User>(`/users/${id}`, form as any, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return resp.data;
  },

  async updateUser(
    id: string,
    payload: Pick<User, 'email' | 'username'>,
  ): Promise<User> {
    const resp = await axiosClient.put<User>(`/users/${id}`, payload);
    return resp.data;
  },

  async changePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<User> {
    // Backend PUT /users/:id accepts updates including password.
    // We pass currentPassword for servers that validate it, and password for update.
    const resp = await axiosClient.put<User>(`/users/${id}`, {
      currentPassword,
      password: newPassword,
    });
    return resp.data;
  },

  async deleteUser(id: string): Promise<void> {
    await axiosClient.delete(`/users/${id}`);
  },
};

export default UserService;
