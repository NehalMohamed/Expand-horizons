// Redux slice for guest checkout: registers/logs in a guest by email.
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const BASE_URL_AUTH = process.env.REACT_APP_AUTH_API_URL;

// Cases: new email -> guest created; existing guest -> logged in again;
// existing registered user -> 401 with a message, user must log in.
export const registerGuest = createAsyncThunk(
  "guest/registerGuest",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        BASE_URL_AUTH + "/RegisterGuest",
        { email },
        { headers: { "Accept-Language": localStorage.getItem("lang") || "en" } }
      );

      if (response.data?.isSuccessed === false) {
        return rejectWithValue({
          message: response.data?.message || response.data?.errors,
          requireLogin: false,
        });
      }
      return response.data;
    } catch (error) {
      const data = error.response?.data;
      return rejectWithValue({
        message: data?.message || data?.errors || error.message,
        requireLogin: error.response?.status === 401,
      });
    }
  }
);

const guestSlice = createSlice({
  name: "guest",
  initialState: {
    loading: false,
    error: null,
    requireLogin: false,
  },
  reducers: {
    resetGuestState: (state) => {
      state.loading = false;
      state.error = null;
      state.requireLogin = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerGuest.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.requireLogin = false;
      })
      .addCase(registerGuest.fulfilled, (state, action) => {
        state.loading = false;
        const user = action.payload?.user;
        localStorage.setItem("token", user?.accessToken);
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("isGuest", "true");
      })
      .addCase(registerGuest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || "An error occurred";
        state.requireLogin = action.payload?.requireLogin === true;
      });
  },
});

export const { resetGuestState } = guestSlice.actions;
export default guestSlice.reducer;
