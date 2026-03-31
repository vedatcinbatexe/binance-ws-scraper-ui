// src/store/wsMiddleware.ts

import type { Middleware } from "@reduxjs/toolkit";
import { snapshotReceived, statusChanged, tickReceived } from "./tickerSlice";
import type { ClientMsg, WsMessage } from "../types";

const WS_URL = "ws://localhost:8080/ws";
const RECONNECT_MS = 3000;

export const wsMiddleware: Middleware = (store) => {
  let ws: WebSocket | null = null;

  function send(msg: ClientMsg) {
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  function connect() {
    ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      store.dispatch(statusChanged("connected"));
      const { subscribed } = store.getState().ticker;
      send({ type: "subscribe", symbols: subscribed });
    };

    ws.onmessage = (event) => {
      const msg: WsMessage = JSON.parse(event.data);

      if (msg.type === "snapshot") {
        store.dispatch(snapshotReceived(msg.pairs));
      } else if (msg.type === "tick") {
        const { type, ...tick } = msg;
        store.dispatch(tickReceived(tick as any));
      }
    };

    ws.onclose = () => {
      store.dispatch(statusChanged("disconnected"));
      setTimeout(connect, RECONNECT_MS);
    };

    ws.onerror = () => {
      store.dispatch(statusChanged("error"));
      ws?.close();
    };
  }

  // Defer until store is fully constructed
  setTimeout(() => {
    store.dispatch(statusChanged("connecting"));
    connect();
  }, 0);

  return (next) => (action: any) => {
    if (action.type === "ticker/subscribe") {
      send({ type: "subscribe", symbols: [action.payload] });
    }
    if (action.type === "ticker/unsubscribe") {
      send({ type: "unsubscribe", symbols: [action.payload] });
    }
    return next(action);
  };
};
