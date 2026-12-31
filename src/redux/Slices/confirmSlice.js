// Redux slice for confirm: state, reducers, and async thunk lifecycle handling.
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  checkAUTH,
  isUserNotLoggedIn,
  isTokenExpiredOnly,
} from "../../helper/helperFN";
import { createAuthError } from "../../utils/authError";
import api from "../../api/axios";
const BOOKING_URL = process.env.REACT_APP_BOOKING_API_URL;


// Async thunk to confirm booking
export const confirmBooking = createAsyncThunk(
  "confirm/confirmBooking",
  async (confirmData, { rejectWithValue }) => {

    try {
      const response = await api.post(
        `${BOOKING_URL}/ConfirmBooking`,
        confirmData
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Transfer bookings are confirmed through the POS endpoint.
export const confirmTransferBooking = createAsyncThunk(
  "confirm/confirmTransferBooking",
  async (confirmData, { rejectWithValue }) => {
    try {
      const response = await api.post(
        `${BOOKING_URL}/ConfirmBookingPos`,
        confirmData
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Slice definition: contains local reducers and async thunk state transitions.
const confirmSlice = createSlice({
  name: "confirm",
  initialState: {
    loading: false,
    error: null,
    success: false,
    confirmed: false,
  },
    // Synchronous reducers for direct state updates from UI actions.
  reducers: {
    resetConfirmState: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.confirmed = false;
    },
    clearConfirmError: (state) => {
      state.error = null;
    },
  },
  // Async lifecycle reducers for pending/fulfilled/rejected thunk states.
  extraReducers: (builder) => {
    builder
      // Confirm Booking
      .addCase(confirmBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(confirmBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.confirmed = action.payload?.success === true;
      })
      .addCase(confirmBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
        state.confirmed = false;
      })
      .addCase(confirmTransferBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(confirmTransferBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.confirmed = action.payload?.success === true;
      })
      .addCase(confirmTransferBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
        state.confirmed = false;
      });
  },
});

export const { resetConfirmState, clearConfirmError } = confirmSlice.actions;
export default confirmSlice.reducer;
