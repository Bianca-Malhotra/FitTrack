import { useQuery } from "@tanstack/react-query";
import { getDailyMetrics } from "../api/dashboardApi";

export default function useDailyMetrics() {
  const query = useQuery({
    queryKey: ["dailyMetrics"],
    queryFn: getDailyMetrics,
  });

  return {
    dailyMetrics: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetchDailyMetrics: query.refetch,
  };
}