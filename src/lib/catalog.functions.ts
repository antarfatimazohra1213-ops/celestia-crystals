import { createServerFn } from "@tanstack/react-start";
import { loadPublicCatalog } from "@/lib/catalog.server";

export const getPublicCatalog = createServerFn({ method: "GET" }).handler(() => loadPublicCatalog());
