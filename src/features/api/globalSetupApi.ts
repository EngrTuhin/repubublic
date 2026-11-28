import { baseApi } from "@/features/api/baseApi";
import { getFilterParams } from "@/lib/utils";

const formatUrl = (endpoint: string, id?: string | number) => {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return id !== undefined && id !== null ? `${cleanEndpoint}/${id}` : cleanEndpoint;
};

const resolveEndpointTags = (endpoint: string, id?: string | number) => {
  const clean = endpoint.toLowerCase();
  const tags: any[] = [
    { type: "GlobalSetup" as const, id: `${endpoint}_LIST` },
    { type: "GlobalSetup" as const, id: "LIST" },
    "GlobalSetup" as const,
  ];
  if (id !== undefined && id !== null) {
    tags.push({ type: "GlobalSetup" as const, id: `${endpoint}_${id}` });
  }

  if (clean.includes("motor")) {
    tags.push({ type: "MotorUnderwriting" as const, id: "LIST" }, "MotorUnderwriting" as const);
    if (id !== undefined && id !== null) {
      tags.push({ type: "MotorUnderwriting" as const, id });
    }
  }
  if (clean.includes("omp")) {
    tags.push({ type: "OmpUnderwriting" as const, id: "LIST" }, "OmpUnderwriting" as const);
    if (id !== undefined && id !== null) {
      tags.push({ type: "OmpUnderwriting" as const, id });
    }
  }
  if (clean.includes("pa")) {
    tags.push({ type: "PaUnderwriting" as const, id: "LIST" }, "PaUnderwriting" as const);
    if (id !== undefined && id !== null) {
      tags.push({ type: "PaUnderwriting" as const, id });
    }
  }
  if (clean.includes("user")) {
    tags.push({ type: "Users" as const, id: "LIST" }, "Users" as const);
    if (id !== undefined && id !== null) {
      tags.push({ type: "Users" as const, id });
    }
  }
  if (clean.includes("department")) {
    tags.push({ type: "Departments" as const, id: "LIST" }, "Departments" as const);
    if (id !== undefined && id !== null) {
      tags.push({ type: "Departments" as const, id });
    }
  }
  if (clean.includes("designation")) {
    tags.push({ type: "Designations" as const, id: "LIST" }, "Designations" as const);
    if (id !== undefined && id !== null) {
      tags.push({ type: "Designations" as const, id });
    }
  }

  return tags;
};

export const globalSetupApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getGlobalList: builder.query<any, { endpoint: string; params?: Record<string, any> }>({
      query: ({ endpoint, params }) => {
        const filters = getFilterParams();
        const baseParams = typeof filters === "object" && filters !== null ? filters : {};
        return {
          url: formatUrl(endpoint),
          method: "GET",
          params: { ...baseParams, ...params },
        };
      },
      providesTags: (result, error, { endpoint }) => resolveEndpointTags(endpoint),
    }),
    createGlobalItem: builder.mutation<any, { endpoint: string; data: any }>({
      query: ({ endpoint, data }) => ({
        url: formatUrl(endpoint),
        method: "POST",
        body: data,
      }),
      invalidatesTags: (result, error, { endpoint }) => resolveEndpointTags(endpoint),
    }),
    updateGlobalItem: builder.mutation<any, { endpoint: string; id: string | number; data: any }>({
      query: ({ endpoint, id, data }) => ({
        url: formatUrl(endpoint, id),
        method: "PUT",
        body: data,
      }),
      invalidatesTags: (result, error, { endpoint, id }) => resolveEndpointTags(endpoint, id),
    }),
    deleteGlobalItem: builder.mutation<any, { endpoint: string; id: string | number }>({
      query: ({ endpoint, id }) => ({
        url: formatUrl(endpoint, id),
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { endpoint, id }) => resolveEndpointTags(endpoint, id),
    }),
    pushGlobalNotification: builder.mutation<any, { id: number | string }>({
      query: ({ id }) => ({
        url: `/v1/global-notifications/${id}/push`,
        method: "POST",
      }),
      invalidatesTags: () => [
        { type: "OmpUnderwriting", id: "v1/global-notifications_LIST" },
        "OmpUnderwriting",
      ],
    }),
    getGlobalNotificationStats: builder.query<any, void>({
      query: () => ({
        url: "/v1/global-notifications/stats",
        method: "GET",
      }),
      providesTags: ["OmpUnderwriting"],
    }),
  }),
});

export const {
  useGetGlobalListQuery,
  useCreateGlobalItemMutation,
  useUpdateGlobalItemMutation,
  useDeleteGlobalItemMutation,
  usePushGlobalNotificationMutation,
  useGetGlobalNotificationStatsQuery,
} = globalSetupApi;
