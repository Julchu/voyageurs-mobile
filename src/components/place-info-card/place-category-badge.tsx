import { cn } from "cn";
import { Text } from "react-native";
import type { MapboxCategoryId } from "@/types/mapbox";
import { getPlaceCategory } from "./utils/place-category";

export const PlaceCategoryBadge = ({
  category,
  className,
}: {
  category: MapboxCategoryId;
  className?: string;
}) => (
  <Text
    numberOfLines={1}
    className={cn(
      "self-start overflow-hidden rounded-full px-3 py-2 text-sm font-medium capitalize",
      getPlaceCategory(category).badgeClassName,
      className,
    )}
  >
    {category.replaceAll("_", " ").trim() || "Place"}
  </Text>
);
