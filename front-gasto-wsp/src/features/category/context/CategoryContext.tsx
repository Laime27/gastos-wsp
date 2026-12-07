import { createScreenContext } from "@/lib/createScreenContext";
import { useCategory } from "../hooks/useCategory";

export const [CategoryProvider, useCategoryContext] = createScreenContext(useCategory, "Category");
