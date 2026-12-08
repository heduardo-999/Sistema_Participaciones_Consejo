import { Injectable, signal } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class ToastService {
  toasts = signal<
    { message: string; type: "success" | "error" | "warning" | "info" }[]
  >([]);
  private _dias_semana = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
    "Domingo",
  ];

  show(
    message: string,
    type: "success" | "error" | "warning" | "info" = "success",
  ) {
    //// console.log('show', message, type);
    this.toasts.update((toasts) => [...toasts, { message, type }]);
    setTimeout(() => {
      this.toasts.update((toasts) => toasts.slice(1));
    }, 3000); // Oculta después de 3 segundos
  }

  formatoLegible(fechaISO: any) {
    if (fechaISO === null || fechaISO === undefined) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";

    const fecha = new Date(fechaISO);
    return new Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23", // Fuerza formato 24 horas
    }).format(fecha);
  }
  formatoLegibleLargo(fechaISO: any) {
    if (fechaISO === null || fechaISO === undefined) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";
    const fecha = new Date(fechaISO);
    // return fecha.toLocaleDateString('es-ES');
    return new Intl.DateTimeFormat("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23", // Fuerza formato 24 horas
    }).format(fecha);
  }
  formatoLegibleLargoDiaSemana(fechaISO: any) {
    if (fechaISO === null || fechaISO === undefined) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";

    const fecha = new Date(fechaISO);
    // return fecha.toLocaleDateString('es-ES');
    return new Intl.DateTimeFormat("es-ES", {
      weekday: "long", // Añade el día de la semana
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23", // Fuerza formato 24 horas
    }).format(fecha);
  }
  formatoLegibleLargoDiaSemanaSinHoras(fechaISO: any) {
    if (fechaISO === null || fechaISO === undefined) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";

    const fecha = new Date(fechaISO);
    // return fecha.toLocaleDateString('es-ES');
    const fechaita = new Intl.DateTimeFormat("es-ES", {
      weekday: "long", // Añade el día de la semana
      year: "numeric",
      month: "long",
      day: "numeric",
      hourCycle: "h23", // Fuerza formato 24 horas
    }).format(fecha);
    return fechaita;
  }
  formatoLegibleLargoDiaSemanaMenosHoras(fechaISO: any) {
    if (fechaISO === null || fechaISO === undefined) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";
    const fecha = new Date(fechaISO);
    // Restar 6 horas
    fecha.setHours(fecha.getHours() - 6);
    return new Intl.DateTimeFormat("es-ES", {
      weekday: "long", // Añade el día de la semana
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23", // Fuerza formato 24 horas
    }).format(fecha);
  }

  formatoLegibleCorto(fechaISO: any) {
    if (fechaISO === null || fechaISO === undefined) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";
    const fecha = new Date(fechaISO);
    // return fecha.toLocaleDateString('es-ES');
    return new Intl.DateTimeFormat("es-ES", {
      year: "2-digit",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23", // Fuerza formato 24 horas
    }).format(fecha);
  }

  /*
  // soloFechaCorta(fechaISO:any = '1986-12-02 10:00:00'): string {
  soloFechaCorta(fechaISO:any): string {
    //console.log('soloFechaCorta: ');
    //console.log('fechaISO: ', fechaISO);
    if(fechaISO === null || fechaISO === undefined) return '';
    fechaISO = fechaISO?.split("-");
    // const la_fecha = `${fechaISO[2]}-${fechaISO[1]}-${fechaISO[0]}`;
    const una_fecha = new Date(fechaISO);
    const hoy = this._dias_semana[una_fecha.getDay() == 0 ? 6 : una_fecha.getDay() - 1];
    return `${ hoy.substring(0, 3) } ${String(una_fecha.getDate()).padStart(2, '0')}-${String(una_fecha.getMonth() + 1).padStart(2, '0')}-${una_fecha.getFullYear()}`;
  }
  /** */

  soloFechaCorta(fechaISO: any): string {
    //console.log('soloFechaCorta: ');
    //console.log('fechaISO: ', fechaISO);

    if (!fechaISO) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";

    // 1) Normalizar el string a un formato compatible con Safari
    //    Ej: "2025-10-30 18:00:00" -> "2025-10-30T18:00:00"
    let fechaStr = String(fechaISO).trim();

    // Validar formato ISO básico (YYYY-MM-DD o YYYY-MM-DDTHH:mm:ss)

    // Si trae espacio entre fecha y hora, lo cambiamos por T
    if (fechaStr.includes(" ")) {
      fechaStr = fechaStr.replace(" ", "T");
    }

    // 2) Crear el Date SIN usar split ni arrays
    const una_fecha = new Date(fechaStr);

    // 3) Validar que la fecha sea válida
    if (isNaN(una_fecha.getTime())) {
      console.error("Fecha inválida en soloFechaCorta:", fechaStr);
      return "";
    }

    // 4) Obtener índice de día de la semana (Lunes=0 ... Domingo=6)
    const idx = una_fecha.getDay() === 0 ? 6 : una_fecha.getDay() - 1;

    // Por seguridad, validar el arreglo
    const hoy = this._dias_semana?.[idx] ?? "";

    if (!hoy) {
      console.error(
        "Índice de día inválido o this._dias_semana incompleto:",
        idx,
      );
      return "";
    }

    // 5) Formatear resultado final
    const dia = String(una_fecha.getDate()).padStart(2, "0");
    const mes = String(una_fecha.getMonth() + 1).padStart(2, "0");
    const anio = una_fecha.getFullYear();

    return `${hoy.substring(0, 3)}<br>${dia}-${mes}-${anio}`;
  }

  soloFechaCortaNormal(fechaISO: any): string {
    if (!fechaISO) return "";
    if (this.verSiFechaEsValida(fechaISO) === false) return "";

    // 1) Normalizar el string a un formato compatible con Safari
    //    Ej: "2025-10-30 18:00:00" -> "2025-10-30T18:00:00"
    let fechaStr = String(fechaISO).trim();
    // Validar formato ISO básico (YYYY-MM-DD o YYYY-MM-DDTHH:mm:ss)

    // Si trae espacio entre fecha y hora, lo cambiamos por T
    if (fechaStr.includes(" ")) {
      fechaStr = fechaStr.replace(" ", "T");
    }

    // 2) Crear el Date SIN usar split ni arrays
    const una_fecha = new Date(fechaStr);

    // 3) Validar que la fecha sea válida
    if (isNaN(una_fecha.getTime())) {
      console.error("Fecha inválida en soloFechaCorta:", fechaStr);
      return "";
    }

    // 4) Obtener índice de día de la semana (Lunes=0 ... Domingo=6)
    const idx = una_fecha.getDay() === 0 ? 6 : una_fecha.getDay() - 1;

    // Por seguridad, validar el arreglo
    const hoy = this._dias_semana?.[idx] ?? "";

    if (!hoy) {
      console.error(
        "Índice de día inválido o this._dias_semana incompleto:",
        idx,
      );
      return "";
    }

    // 5) Formatear resultado final
    const dia = String(una_fecha.getDate()).padStart(2, "0");
    const mes = String(una_fecha.getMonth() + 1).padStart(2, "0");
    const anio = una_fecha.getFullYear();

    return `${hoy.substring(0, 3)} ${dia}-${mes}-${anio}`;
  }

  // verSiFechaEsValida(fechaISO: any): boolean {
  //   fechaISO = String(fechaISO).trim();
  //   const isoRegex = /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:\d{2})?$/;
  //   if (!isoRegex.test(fechaISO)) {
  //     console.error('Formato de fechaISO inválido:', fechaISO);
  //     return false;
  //   }
  //   return fechaISO;
  // }

  verSiFechaEsValida(fechaInput: any): boolean {
    if (!fechaInput) return false;

    const fechaStr = String(fechaInput).trim();

    // Regex mejorado para ambos formatos
    const regex = /^\d{4}-\d{2}-\d{2}(?:[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?)?$/;

    if (!regex.test(fechaStr)) {
      console.warn("Formato de fecha inválido:", fechaStr);
      return false;
    }

    // Intentar crear Date object
    const fecha = new Date(fechaStr);

    // Validar que sea una fecha válida
    return !isNaN(fecha.getTime()) && fecha.toString() !== "";
  }

  moverAlId(id: string) {
    setTimeout(() => {
      const elemento = document.getElementById(id);
      if (elemento) {
        elemento.scrollIntoView({ behavior: "smooth", block: "center" });
        //agregar un efecto de parpadeo al elemento, pero quitarla despues de 3 segundos
        elemento.classList.add("resalte");
        setTimeout(() => {
          elemento.classList.remove("resalte");
        }, 3000);
      } else {
        console.warn("No se encontró el elemento con id:", id);
      }
    }, 100); // Pequeño retraso para asegurar que el DOM esté listo
  }

  subirAltop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }
}
