import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

const paths = [
  "/",
  "/services",
  "/products",
  "/products/gold-laboratory-software",
  "/products/blinko-jewelry-management-software",
  "/products/karkhana-software",
  "/products/stock-handler-pro",
  "/portfolio",
  "/about",
  "/our-history",
  "/blogs",
  "/contact",
  "/admin/chat",
];

describe("App routing", () => {
  it.each(paths)("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
