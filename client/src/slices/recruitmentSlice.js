import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as recruitmentService from "../services/RecruitmentService";

// Async thunks
export const fetchRecruitments = createAsyncThunk(
  "recruitment/fetchRecruitments",
  async (_, { rejectWithValue }) => {
    try {
      const response = await recruitmentService.getRecruitments();
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createRecruitmentAsync = createAsyncThunk(
  "recruitment/createRecruitment",
  async (recruitmentData, { rejectWithValue }) => {
    try {
      const response = await recruitmentService.createRecruitment(recruitmentData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateRecruitmentAsync = createAsyncThunk(
  "recruitment/updateRecruitment",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await recruitmentService.updateRecruitment(id, data);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteRecruitmentAsync = createAsyncThunk(
  "recruitment/deleteRecruitment",
  async (id, { rejectWithValue }) => {
    try {
      await recruitmentService.deleteRecruitment(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const hireApplicantAsync = createAsyncThunk(
  "recruitment/hireApplicant",
  async ({ id, applicantEmail }, { rejectWithValue }) => {
    try {
      const response = await recruitmentService.hireApplicant(id, { applicantEmail });
      return { id, applicantEmail, employee: response.employee };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Slice
const recruitmentSlice = createSlice({
  name: "recruitment",
  initialState: {
    recruitments: [],
    loading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch recruitments
      .addCase(fetchRecruitments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRecruitments.fulfilled, (state, action) => {
        state.loading = false;
        state.recruitments = action.payload;
      })
      .addCase(fetchRecruitments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create recruitment
      .addCase(createRecruitmentAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRecruitmentAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.recruitments.push(action.payload);
        state.success = "Job posting created successfully!";
      })
      .addCase(createRecruitmentAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update recruitment
      .addCase(updateRecruitmentAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRecruitmentAsync.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.recruitments.findIndex(
          (recruitment) => recruitment._id === action.payload._id
        );
        if (index !== -1) {
          state.recruitments[index] = action.payload;
        }
        state.success = "Job posting updated successfully!";
      })
      .addCase(updateRecruitmentAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete recruitment
      .addCase(deleteRecruitmentAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRecruitmentAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.recruitments = state.recruitments.filter(
          (recruitment) => recruitment._id !== action.payload
        );
        state.success = "Job posting deleted successfully!";
      })
      .addCase(deleteRecruitmentAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Hire applicant
      .addCase(hireApplicantAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(hireApplicantAsync.fulfilled, (state, action) => {
        state.loading = false;
        const { id, applicantEmail, employee } = action.payload;
        const recruitment = state.recruitments.find(rec => rec._id === id);
        if (recruitment) {
          const applicant = recruitment.applicants.find(app => app.email === applicantEmail);
          if (applicant) {
            applicant.status = "hired";
          }
          recruitment.hiredEmployeeId = employee._id;
        }
        state.success = "Applicant hired successfully!";
      })
      .addCase(hireApplicantAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearMessages } = recruitmentSlice.actions;
export default recruitmentSlice.reducer;