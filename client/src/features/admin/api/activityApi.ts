import type { ActivityPage } from "../adminTypes.ts";
import { baseApi } from "../../../shared/api/baseApi.ts";

export const activityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Any write in any domain adds a log entry, and those writes don't
    // invalidate this, so each visit and page change refetches it instead
    getActivity: builder.query<ActivityPage, { page: number; limit: number }>({
      query: (params) => ({ url: "/api/activity", params }),
    }),
  }),
});

export const { useGetActivityQuery } = activityApi;
