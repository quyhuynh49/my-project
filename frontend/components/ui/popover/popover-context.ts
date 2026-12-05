"use client";

import { createContext } from "react";
import type { PopoverContextValue } from "./popover.types";

export const PopoverContext = createContext<PopoverContextValue | null>(null);
