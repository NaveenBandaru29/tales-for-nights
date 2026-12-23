// store/slices/authSlice.ts
import { createSlice/* , PayloadAction */ } from '@reduxjs/toolkit';
import type { User } from '../../types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  // True only after the server confirmed the session with /api/auth/me.
  // Admin controls must wait for this, because localStorage alone can be stale.
  verified: boolean;
  error: string | null;
}

// Who was signed in last on this browser. This is only a hint for the first
// paint: the login token is in an httpOnly cookie that no script can read.
const loadAuthState = (): AuthState => {
  if (typeof window !== 'undefined') {
    // Older versions kept the token here. Remove any copy that is left.
    localStorage.removeItem('token');
    const userStr = localStorage.getItem('user');
    
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        return {
          user,
          isAuthenticated: true,
          verified: false,
          error: null,
        };
      } catch (error) {
        // Handle parse error
        console.log("error:",error)
        localStorage.removeItem('user');
      }
    }
  }
  
  return {
    user: null,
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
      state.user = payload;
      state.isAuthenticated = true;
      state.verified = true;
      state.error = null;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.verified = false;
      
      // Clear localStorage
      if (typeof window !== 'undefined') {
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
