// src/store/index.ts

import { configureStore } from "@reduxjs/toolkit";
import tickerReducer from "./tickerSlice";
import { wsMiddleware } from "./wsMiddleware";

export const store = configureStore({
  reducer: {
    ticker: tickerReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(wsMiddleware),
});

// These types are used throughout the app
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
