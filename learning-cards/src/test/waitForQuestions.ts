import type { QueryClient } from "@tanstack/react-query";
import { act } from "react";
import { expect, vi } from "vitest";

export async function waitForQuestions(client: QueryClient, topicId: string) {
  await act(async () => {
    await vi.waitFor(() => {
      expect(client.getQueryState(["questions", topicId])?.fetchStatus).toBe(
        "idle",
      );
    });
    // Query observers notify React on a scheduled task.
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}
