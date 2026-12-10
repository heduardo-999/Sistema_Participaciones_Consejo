import { Injectable, NgZone } from "@angular/core";
import { io, Socket } from "socket.io-client";

@Injectable({
  providedIn: "root",
})
export class RealtimeService {
  private socket: Socket | null = null;

  constructor(private zone: NgZone) {}

  connect(): void {
    // ✅ Si ya existe la instancia (conectada o intentando conectar), NO hacemos nada.
    if (this.socket) return;

    this.socket = io("/", {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    this.socket.on("connect", () => {
      console.log("Socket conectado (borre):", this.socket?.id);
    });

    this.socket.on("disconnect", () => {
      console.log("Socket desconectado (borre)");
    });

    this.socket.on("connect_error", (error) => {
      console.error("Error conectando Socket.IO (borre):", error.message);
    });
  }

  on(event: string, callback: (payload: any) => void): void {
    this.connect();
    // ✅ NO usamos this.socket?.off(event) aquí. Dejamos que Angular destruya el componente
    // y use su propio ngOnDestroy con this.realtime.off(...)
    if (this.socket) {
      this.socket.on(event, (payload) => {
        this.zone.run(() => {
          callback(payload);
        });
      });
    }
  }

  off(event: string): void {
    this.socket?.off(event);
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }
}
