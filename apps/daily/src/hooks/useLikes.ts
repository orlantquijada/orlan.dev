import { useEffect, useState } from "react";
import { getLikes } from "@/lib/actions";
import type { Month } from "@/lib/like";
import { getAllLikedDates } from "@/lib/like";

// null until localStorage is read, so the empty state never flashes.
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

  return likes;
}

export type Like = Awaited<ReturnType<typeof getLikes>>[number];
