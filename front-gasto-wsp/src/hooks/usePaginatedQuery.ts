import { keepPreviousData, useQuery, type QueryKey } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import type { PaginatedResponse } from "@/types/PaginationType";

interface PaginatedQueryOptions<T> {
  queryKey: QueryKey;
  queryFn: (page: number) => Promise<PaginatedResponse<T>>;
}

const readPage = (value: string | null) => {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
};

export const usePaginatedQuery = <T,>({ queryKey, queryFn }: PaginatedQueryOptions<T>) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams.get("page"));

  const query = useQuery({
    queryKey: [...queryKey, page],
    queryFn: () => queryFn(page),
    placeholderData: keepPreviousData,
  });

  const totalPages = query.data?.meta.lastPage ?? 1;
  const items = query.data?.data ?? [];

  const setPage = useCallback(
    (value: number) =>
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        if (value > 1) next.set("page", String(value));
        else next.delete("page");
        return next;
      }),
    [setSearchParams],
  );

  useEffect(() => {
    if (!query.isFetching && query.data && items.length === 0 && page > 1) {
      setPage(Math.min(page - 1, totalPages));
    }
  }, [query.isFetching, query.data, items.length, page, totalPages, setPage]);

  return {
    data: {
      items,
      total: query.data?.meta.total ?? 0,
      isLoading: query.isLoading,
      isFetching: query.isFetching,
      isError: query.isError,
      refetch: query.refetch,
    },
    pagination: {
      page,
      totalPages,
      setPage,
      next: () => setPage(Math.min(page + 1, totalPages)),
      previous: () => setPage(Math.max(page - 1, 1)),
    },
  };
};

export type PaginationGroup = ReturnType<typeof usePaginatedQuery>["pagination"];
