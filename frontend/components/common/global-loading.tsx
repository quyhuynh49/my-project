"use client";

import { useEffect, useState } from "react";
import { BehaviorSubject } from "rxjs";
import IcLoaderCircle from "../icons/IcLoaderCircle";

export class GlobalLoading {
  static subject = new BehaviorSubject<boolean>(false);

  static async with<T>(promise: Promise<T>): Promise<T> {
    this.subject.next(true);
    try {
      const result = await promise;
      return result;
    } finally {
      this.subject.next(false);
    }
  }

  static show() {
    this.subject.next(true);
  }

  static hide() {
    this.subject.next(false);
  }
}

export const GlobalLoadingComponent = () => {
  const [isLoading, setLoading] = useState<boolean>(
    GlobalLoading.subject.value,
  );

  useEffect(() => {
    const subcription = GlobalLoading.subject.subscribe(setLoading);
    return () => subcription.unsubscribe();
  }, []);

  if (!isLoading) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/20">
      <IcLoaderCircle className="size-10 animate-spin text-primary stroke-primary" />
    </div>
  );
};
