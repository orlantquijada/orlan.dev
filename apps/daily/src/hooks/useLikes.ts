import { useEffect, useState } from "react";
import { getLikes } from "@/lib/actions";
import type { Month } from "@/lib/like";
import { getAllLikedDates } from "@/lib/like";

export function useLikes(month?: Month) {
  const [likes, setLikes] = useState<Like[] | null>(null);

  useEffect(() => {
    if (typeof localStorage === "object") {
      const likedDates = getAllLikedDates(month);
      if (likedDates.length) {
        getLikes(likedDates).then(setLikes);
      } else {
        setLikes([]);
      }
    }
  }, [month]);

  // null until localStorage is read, so callers can tell "none" from "not yet".
  return likes;
}

export type Like = Awaited<ReturnType<typeof getLikes>>[number];
