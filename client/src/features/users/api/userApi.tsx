import type { UserFormData, UserProfile, UserType } from "../userTypes"; // User = Omit<UserFormData, "password">
import { baseApi } from "../../../shared/api/baseApi.ts";

type NewUserInput = Omit<UserFormData, "_id" | "role">;

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query<UserType[], void>({
      query: () => "/api/users",
      providesTags: [{ type: "User", id: "LIST" }],
    }),

    // Signing up also logs the user in, so "Auth" refreshes the current user
    // that the Navbar and ProtectedRoute read
    createUser: builder.mutation<UserType, NewUserInput>({
      query: (newUser) => ({
        url: "/api/users/register",
        method: "POST",
        body: newUser,
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "Auth"],
    }),

    updateUserRole: builder.mutation<UserType, { id: string; role: string }>({
      query: ({ id, role }) => ({
        url: `/api/users/${id}/role`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
      ],
    }),

    // The Navbar shows the current user's name, so refresh "Auth" too
    updateMyProfile: builder.mutation<UserType, UserProfile>({
      query: (profile) => ({
        url: "/api/users/me/profile",
        method: "PATCH",
        body: { profile },
      }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "Auth"],
    }),

    // No tags: nothing the client shows changes. The server replaces this
    // browser's cookie and logs out every other device
    changeMyPassword: builder.mutation<
      { success: boolean },
      { currentPassword: string; newPassword: string }
    >({
      query: (passwords) => ({
        url: "/api/users/me/password",
        method: "PATCH",
        body: passwords,
      }),
    }),

    // An admin makes a link for someone who forgot their password. The token
    // comes back once. No tags: nothing cached changes
    createPasswordReset: builder.mutation<
      { token: string; expiresAt: string },
      string
    >({
      query: (id) => ({
        url: `/api/users/${id}/password-reset`,
        method: "POST",
      }),
    }),

    // Uses that link, without being logged in. The page clears every cache
    resetPassword: builder.mutation<
      { success: boolean },
      { token: string; newPassword: string }
    >({
      query: (body) => ({
        url: "/api/users/password-reset",
        method: "POST",
        body,
      }),
    }),

    // "Auth" refreshes the current user in case an admin deleted themselves.
    // Their next /me gets a 401, and baseApi then clears every cache
    deleteUser: builder.mutation<UserType, string>({
      query: (id) => ({
        url: `/api/users/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, id) => [
        { type: "User", id },
        { type: "User", id: "LIST" },
        "Auth",
      ],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useCreateUserMutation,
  useUpdateUserRoleMutation,
  useUpdateMyProfileMutation,
  useChangeMyPasswordMutation,
  useCreatePasswordResetMutation,
  useResetPasswordMutation,
  useDeleteUserMutation,
} = userApi;
