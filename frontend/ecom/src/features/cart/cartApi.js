import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithReauth } from '../../utils/baseQueryWithReauth';

const baseQuery = baseQueryWithReauth();

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery,
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    validateCart: builder.mutation({
      query: (items) => ({
        url: '/cart/validate',
        method: 'POST',
        body: { items },
      }),
    }),
  }),
});

export const {
  useValidateCartMutation,
} = cartApi;