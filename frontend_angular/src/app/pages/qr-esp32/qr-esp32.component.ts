import { Component, OnDestroy, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute } from "@angular/router";
import { ApiService } from "../../core/services/api.service";
import { RealtimeService } from "../../core/services/realtime.service";

@Component({
  selector: "app-qr-esp32",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./qr-esp32.component.html",
})
export class QrEsp32Component implements OnInit, OnDestroy {
  token = "";
  refreshInterval: any = null;
  private validandoToken = false;
  private readonly REFRESH_RESPALDO_MS = 60000;

  loading = signal(false);
  refreshing = signal(false);
  sending = signal(false);
  error = signal("");
  message = signal("");
  toast = signal<{
    tipo: "success" | "error" | "info";
    mensaje: string;
  } | null>(null);

  data = signal<any>(null);
  voteSending = signal(false);
  voteMessage = signal("");

  constructor(
    private route: ActivatedRoute,
    private api: ApiService,
    private realtime: RealtimeService,
  ) {}

  async ngOnInit(): Promise<void> {
    this.token = this.route.snapshot.paramMap.get("token") || "";

    if (!this.token) {
      this.error.set("No se encontró el token QR.");
      return;
    }

    await this.validarToken();

    this.iniciarSocketQr();

    // Respaldo ligero: Socket.IO actualiza en tiempo real; este intervalo solo revalida cada minuto.
    this.refreshInterval = setInterval(() => {
      this.validarToken(true);
    }, this.REFRESH_RESPALDO_MS);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }

    this.realtime.off("reunion:updated");
    this.realtime.off("intervenciones:updated");
    this.realtime.off("participantes:updated");
    this.realtime.off("lugares:updated");
    this.realtime.off("votacion:updated");
  }

  private iniciarSocketQr(): void {
    this.realtime.connect();

    this.realtime.on("reunion:updated", async () => {
      await this.validarToken(true);
    });

    this.realtime.on("intervenciones:updated", async () => {
      await this.validarToken(true);
    });

    this.realtime.on("participantes:updated", async () => {
      await this.validarToken(true);
    });

    this.realtime.on("lugares:updated", async () => {
      await this.validarToken(true);
    });

    this.realtime.on("votacion:updated", async () => {
      await this.validarToken(true);
    });
  }

  async validarToken(silent = false): Promise<void> {
    if (this.validandoToken) return;

    this.validandoToken = true;

    if (silent) {
      this.refreshing.set(true);
    } else {
      this.loading.set(true);
    }

    this.error.set("");

    try {
      const res: any = await this.api.post("/qr/validar", {
        token: this.token,
      });

      this.data.set(res?.data?.data ?? res?.data ?? res);
      await this.cargarVotacionQr();
    } catch (error: any) {
      console.error("Error validando QR:", error);
      this.error.set(
        this.extractError(error) ||
          "QR inválido, expirado o reunión no activa.",
      );
      this.toastError(this.error());
      this.data.set(null);

      if (this.refreshInterval) {
        clearInterval(this.refreshInterval);
      }
    } finally {
      this.validandoToken = false;
      this.loading.set(false);
      this.refreshing.set(false);
    }
  }

  async pulsarBoton(): Promise<void> {
    if (!this.token || this.sending()) return;

    this.sending.set(true);
    this.error.set("");
    this.message.set("");

    try {
      const res: any = await this.api.post("/qr/interaccion", {
        token: this.token,
        accion: "solicitar_intervencion",
      });

      const body = res?.data ?? res;

      this.message.set(body?.message || "Acción realizada correctamente.");
      this.toastSuccess(this.message());
      this.data.set(body?.data ?? body);

      setTimeout(() => {
        this.message.set("");
      }, 3500);
    } catch (error: any) {
      console.error("Error realizando acción:", error);
      this.error.set(
        this.extractError(error) || "No se pudo realizar la acción.",
      );
      this.toastError(this.error());
    } finally {
      this.sending.set(false);
    }
  }

  async cargarVotacionQr(): Promise<void> {
    if (!this.token || !this.data()) return;

    try {
      const res: any = await this.api.post("/qr/votacion/activa", {
        token: this.token,
      });

      const body = res?.data?.data ?? res?.data ?? res;
      this.data.set({
        ...this.data(),
        votacion: body?.votacion ?? null,
        voto: body?.voto ?? null,
        puede_votar: Boolean(body?.puede_votar),
        motivo_votacion: body?.motivo ?? "",
      });
    } catch {
      this.data.set({
        ...this.data(),
        votacion: null,
        voto: null,
        puede_votar: false,
        motivo_votacion: "",
      });
    }
  }

  async votar(valor: "si" | "no" | "abstencion"): Promise<void> {
    if (!this.token || this.voteSending()) return;

    this.voteSending.set(true);
    this.voteMessage.set("");
    this.error.set("");

    try {
      const res: any = await this.api.post("/qr/votacion/votar", {
        token: this.token,
        voto: valor,
      });

      const body = res?.data?.data ?? res?.data ?? res;

      this.voteMessage.set(
        body?.message || res?.data?.message || "Voto registrado correctamente.",
      );
      this.toastSuccess(this.voteMessage());

      this.data.set({
        ...this.data(),
        votacion: body?.votacion ?? this.votacion(),
        voto: body?.voto ?? { voto: valor },
        puede_votar: false,
      });

      setTimeout(() => {
        this.voteMessage.set("");
      }, 3500);
    } catch (error: any) {
      console.error("Error registrando voto:", error);
      this.error.set(
        this.extractError(error) || "No se pudo registrar tu voto.",
      );
      this.toastError(this.error());
    } finally {
      this.voteSending.set(false);
    }
  }

  votacion(): any {
    return this.data()?.votacion || null;
  }

  votoRegistrado(): any {
    return this.data()?.voto || null;
  }

  puedeVotar(): boolean {
    return Boolean(this.data()?.puede_votar);
  }

  textoVotoRegistrado(): string {
    const voto = String(this.votoRegistrado()?.voto || "").toLowerCase();

    if (voto === "si") return "Sí";
    if (voto === "no") return "No";
    if (voto === "abstencion") return "Abstención";

    return "";
  }

  participante(): any {
    return this.data()?.participante || {};
  }

  reunion(): any {
    return this.data()?.reunion || {};
  }

  intervencion(): any {
    return this.data()?.intervencion || {};
  }

  estadoParticipante(): string {
    return String(this.participante()?.status || "").toLowerCase();
  }

  estadoLedParticipante(): string {
    const estado = this.estadoParticipante();

    if (estado === "presente") return "verde";
    if (estado === "ausente") return "azul";
    if (estado === "retirado") return "rojo";

    return "rojo";
  }

  estadoLedIntervencion(): string {
    return this.intervencion()?.estado_led || "no_participa";
  }

  textoBoton(): string {
    if (this.sending()) return "Procesando...";

    const estado = this.estadoLedIntervencion();

    if (estado === "solicita_participacion") {
      return "Cancelar solicitud";
    }

    if (estado === "participa") {
      return "Finalizar intervención";
    }

    return "Solicitar intervención";
  }

  textoIntervencion(): string {
    const estado = this.estadoLedIntervencion();

    if (estado === "solicita_participacion") {
      return "Solicitud pendiente";
    }

    if (estado === "participa") {
      return "Participando ahora";
    }

    return "Sin intervención";
  }

  descripcionBoton(): string {
    const estado = this.estadoLedIntervencion();

    if (estado === "solicita_participacion") {
      return "Pulsa nuevamente para cancelar la solicitud.";
    }

    if (estado === "participa") {
      return "Pulsa cuando termines tu intervención.";
    }

    return "Pulsa para pedir la palabra en la reunión.";
  }

  ledParticipanteClass(): string {
    const estado = this.estadoLedParticipante();

    if (estado === "verde")
      return "bg-green-400 shadow-[0_0_30px_rgba(74,222,128,0.95)]";
    if (estado === "azul")
      return "bg-blue-400 shadow-[0_0_30px_rgba(96,165,250,0.95)]";

    return "bg-red-500 shadow-[0_0_30px_rgba(239,68,68,0.95)]";
  }

  ledParticipanteTexto(): string {
    const estado = this.estadoLedParticipante();

    if (estado === "verde") return "Activo";
    if (estado === "azul") return "Ausente";

    return "Inactivo";
  }

  ledIntervencionClass(): string {
    const estado = this.estadoLedIntervencion();

    if (estado === "solicita_participacion") {
      return "bg-yellow-300 shadow-[0_0_30px_rgba(253,224,71,0.95)] animate-pulse";
    }

    if (estado === "participa") {
      return "bg-yellow-300 shadow-[0_0_30px_rgba(253,224,71,0.95)]";
    }

    return "bg-slate-700 shadow-inner";
  }

  ledIntervencionTexto(): string {
    const estado = this.estadoLedIntervencion();

    if (estado === "solicita_participacion") return "Parpadeando";
    if (estado === "participa") return "Encendido";

    return "Apagado";
  }

  actionButtonClass(): string {
    const estado = this.estadoLedIntervencion();

    if (estado === "solicita_participacion") {
      return "bg-yellow-500 text-slate-950 hover:bg-yellow-400";
    }

    if (estado === "participa") {
      return "bg-red-600 text-white hover:bg-red-700";
    }

    return "bg-blue-700 text-white hover:bg-blue-600";
  }

  formatDate(fecha: string): string {
    if (!fecha) return "Sin fecha";

    const partes = fecha.toString().split("T")[0].split("-");
    return partes.length === 3
      ? `${partes[2]}/${partes[1]}/${partes[0]}`
      : fecha;
  }

  formatDateTime(fecha: string): string {
    if (!fecha) return "Sin fecha";

    const date = new Date(fecha);
    if (isNaN(date.getTime())) return fecha;

    return date.toLocaleString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  private mostrarToast(
    tipo: "success" | "error" | "info",
    mensaje: string,
  ): void {
    this.toast.set({ tipo, mensaje: this.traducirMensaje(mensaje) });
    setTimeout(() => {
      if (this.toast()?.mensaje === this.traducirMensaje(mensaje))
        this.toast.set(null);
    }, 4200);
  }

  toastSuccess(mensaje: string): void {
    this.mostrarToast("success", mensaje);
  }
  toastError(mensaje: string): void {
    this.mostrarToast("error", mensaje);
  }
  toastInfo(mensaje: string): void {
    this.mostrarToast("info", mensaje);
  }

  private extractError(error: any): string {
    const data = error?.response?.data ?? error?.data ?? error;

    if (data?.message) return this.traducirMensaje(data.message);

    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0];
      return this.traducirMensaje(
        data.errors[firstKey]?.[0] || "Error de validación.",
      );
    }

    return "";
  }

  private traducirMensaje(mensaje: string): string {
    const texto = String(mensaje || "");
    const traducciones: Record<string, string> = {
      "Unauthenticated.": "Tu sesión expiró. Vuelve a iniciar sesión.",
      Unauthorized: "No tienes autorización para realizar esta acción.",
      "No autorizado": "No tienes autorización para realizar esta acción.",
      "The token field is required.": "No se recibió el token de acceso.",
      "The voto field is required.": "Selecciona una opción para votar.",
      "The selected voto is invalid.": "La opción seleccionada no es válida.",
    };
    return traducciones[texto] || texto;
  }
}
