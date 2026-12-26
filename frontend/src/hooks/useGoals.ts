import { useQuery } from "@tanstack/react-query";
import { getGoals } from "../api/dashboardApi";

export default function useGoals() {
  const query = useQuery({
    queryKey: ["goals"],
    queryFn: getGoals,
  });

  return {
    goals: query.data ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetchGoals: query.refetch,
  };
}