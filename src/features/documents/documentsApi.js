import { baseApi } from "../api/baseApi";

const documentInvalidateTags = (result, error, arg) => {
  const id = arg?.id ?? (typeof arg === "string" || typeof arg === "number" ? arg : undefined);
  const tags = [
    { type: "Document", id: "LIST" },
    { type: "MotorUnderwriting", id: "LIST" },
    { type: "OmpUnderwriting", id: "LIST" },
    { type: "PaUnderwriting", id: "LIST" },
    { type: "GlobalSetup", id: "LIST" },
    "Document",
    "MotorUnderwriting",
    "OmpUnderwriting",
    "PaUnderwriting",
    "GlobalSetup",
  ];
  if (id) {
    tags.push({ type: "Document", id });
  }
  return tags;
};

export const documentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDocuments: builder.query({
      query: (params) => ({
        url: "/v1/documents",
        method: "GET",
        params,
      }),
      providesTags: (result) => {
        const items = result?.data || result;
        return Array.isArray(items)
          ? [
              ...items.map(({ id }) => ({ type: "Document", id })),
              { type: "Document", id: "LIST" },
            ]
          : [{ type: "Document", id: "LIST" }];
      },
    }),
    uploadDocument: builder.mutation({
      query: (formData) => ({
        url: "/v1/documents",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: (result, error, arg) => documentInvalidateTags(result, error, arg),
    }),
    approveDocument: builder.mutation({
      query: ({ id, remarks }) => ({
        url: `/v1/documents/${id}/approve`,
        method: "POST",
        body: { remarks },
      }),
      invalidatesTags: (result, error, arg) => documentInvalidateTags(result, error, arg),
    }),
    rejectDocument: builder.mutation({
      query: ({ id, remarks }) => ({
        url: `/v1/documents/${id}/reject`,
        method: "POST",
        body: { remarks },
      }),
      invalidatesTags: (result, error, arg) => documentInvalidateTags(result, error, arg),
    }),
    updateDocumentStatus: builder.mutation({
      query: ({ id, status, remarks }) => ({
        url: `/v1/documents/${id}`,
        method: "PUT",
        body: { status, remarks },
      }),
      invalidatesTags: (result, error, arg) => documentInvalidateTags(result, error, arg),
    }),
    deleteDocument: builder.mutation({
      query: (id) => ({
        url: `/v1/documents/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, arg) => documentInvalidateTags(result, error, arg),
    }),
  }),
  overrideExisting: true,
});

export const {
  useGetDocumentsQuery,
  useUploadDocumentMutation,
  useApproveDocumentMutation,
  useRejectDocumentMutation,
  useUpdateDocumentStatusMutation,
  useDeleteDocumentMutation,
} = documentsApi;
