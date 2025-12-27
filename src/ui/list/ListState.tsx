import type { PropsWithChildren } from "react";
import { ListError } from "./ListError";

type ListStateProps = PropsWithChildren<{
  isLoading: boolean;
  isError: boolean;
  error: unknown;
}>;

export function ListState({ isLoading, isError, error, children }: ListStateProps) {
  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError) {
    return <ListError error={error} />;
  }

  return <>{children}</>;
}