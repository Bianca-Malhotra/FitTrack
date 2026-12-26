import { useQuery } from "@tanstack/react-query";
import { getProfile } from "../api/dashboardApi";

export default function useProfile() {
  const query = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetchProfile: query.refetch,
  };
}