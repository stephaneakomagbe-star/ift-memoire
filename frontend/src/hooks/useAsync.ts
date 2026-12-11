import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

export const useApi = <T,>(path: string, enabled = true) =>
  useQuery<T>({ queryKey: [path], queryFn: () => api.get<T>(path), enabled, retry: false });
