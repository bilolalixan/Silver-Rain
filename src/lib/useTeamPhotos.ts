"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { TEAM } from "@/lib/data";

const DEFAULT_PHOTOS = TEAM.map((m) => m.image);

type DbMember = {
  id: string;
  image: string;
  order_index: number;
  active: boolean;
};

export function useTeamPhotos(): string[] | null {
  const [photos, setPhotos] = useState<string[] | null>(null);

  useEffect(() => {
    supabase
      .from("team_members")
      .select("*")
      .eq("active", true)
      .order("order_index")
      .then(({ data }) => {
        if (data && data.length > 0) {
          setPhotos((data as DbMember[]).map((m) => m.image).filter(Boolean));
        } else {
          setPhotos(DEFAULT_PHOTOS);
        }
      });
  }, []);

  return photos;
}
