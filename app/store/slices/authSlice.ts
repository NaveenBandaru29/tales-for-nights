// store/slices/authSlice.ts
import { createSlice/* , PayloadAction */ } from '@reduxjs/toolkit';

interface User {
  id: string;
  username: string;
  isAdmin: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  // True only after the server confirmed the saved token with /api/auth/me.
  // Admin controls must wait for this, because localStorage alone can be stale.
  verified: boolean;
  error: string | null;
}

// Initialize state from localStorage if available
const loadAuthState = (): AuthState => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        return {
          user,
          token,
          isAuthenticated: true,
          verified: false,
          error: null,
        };
      } catch (error) {
        // Handle parse error
        console.log("error:",error)
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
  }
  
  return {
    user: null,
    token: null,
    isAuthenticated: false,
    verified: false,
    error: null,
  };
};

const initialState: AuthState = loadAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser:(state,{payload})=>{
      state.user = payload.user;
      state.token = payload.token;
      state.isAuthenticated = true;
      state.verified = true;
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.verified = false;
      
      // Clear localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const { logout, clearError,setUser } = authSlice.actions;

export default authSlice.reducer;
