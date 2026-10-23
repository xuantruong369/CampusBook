import { api } from "@/lib/api";
import type {
  AccountRequestCountResponse,
  ApproveAccountRequestResponse,
  GetAccountRequestDetailResponse,
  GetAccountRequestsRequest,
  GetAccountRequestsResponse,
  RejectAccountRequestBody,
  RejectAccountRequestResponse,
} from "@/types/api/account-request";

export const accountRequestService = {
  async approveAccountRequest(
    id: string,
  ): Promise<ApproveAccountRequestResponse> {
    const response = await api.patch<ApproveAccountRequestResponse>(
      `/account-requests/${id}/approve`,
    );

    return response.data;
  },

  async getAccountRequestDetail(
    id: string,
  ): Promise<GetAccountRequestDetailResponse> {
    const response = await api.get<GetAccountRequestDetailResponse>(
      `/account-requests/${id}`,
    );

    return response.data;
  },

  async rejectAccountRequest(
    id: string,
    body: RejectAccountRequestBody,
  ): Promise<RejectAccountRequestResponse> {
    const response = await api.patch<RejectAccountRequestResponse>(
      `/account-requests/${id}/reject`,
      body,
    );

    return response.data;
  },

  async getAccountRequests(
    query: GetAccountRequestsRequest,
  ): Promise<GetAccountRequestsResponse> {
    const response = await api.get("/account-requests", {
      params: query,
    });

    return response.data;
  },

  async getAccountRequestCount(): Promise<AccountRequestCountResponse> {
    const response = await api.get("/account-requests/counts");

    return response.data;
  },
};
