"use client";
import { useEffect, useState } from "react";
import type { DiscoveryStatus } from "../discovery";
export function useDiscovery() {
  const [snapshot,setSnapshot] = useState<DiscoveryStatus>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/books/discovery?status=1",{signal:controller.signal}).then(response => response.ok ? response.json() : Promise.reject()).then(setSnapshot).catch(() => {});
    return () => controller.abort();
  },[]);
  return snapshot;
}
