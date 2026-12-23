import { apiRequest } from '@/app/store/apis/apiClient';
import { LoginFormData, ApiResponse, User, UserDetails } from '@/app/types';
import { AccountValues, SignupValues } from '@/app/utils/signupRules';


export interface AuthResponseData {
  user: User;
}

export const login = async (credentials: LoginFormData) => {
  const response = await apiRequest<ApiResponse<AuthResponseData>>({
    url: '/auth/login',
    method: 'POST',
    data: credentials,
  });
  return response.data as AuthResponseData;
};

export const register = async (userData: SignupValues) => {
  const response = await apiRequest<ApiResponse<User>>({
    url: '/auth/register',
    method: 'POST',
    data: userData,
  });
  return response.data;
};

export const getAccount = async () => {
  const response = await apiRequest<ApiResponse<UserDetails>>({
    url: '/account',
    method: 'GET',
  });
  return response.data as UserDetails;
};

/** `currentPassword` is needed only when the email changes. */
export const updateAccount = async (values: AccountValues & { currentPassword?: string }) => {
  const response = await apiRequest<ApiResponse<UserDetails>>({
    url: '/account',
    method: 'PATCH',
    data: values,
  });
  return response.data as UserDetails;
};

export const changePassword = async (passwords: { currentPassword: string; newPassword: string }) => {
  return apiRequest<ApiResponse<never>>({
    url: '/account/password',
    method: 'POST',
    data: passwords,
  });
};
