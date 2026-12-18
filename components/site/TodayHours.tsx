"use client";

import { useEffect, useState } from "react";
import { HORARIOS } from "@/content/sections";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const allEqual = HORARIOS.every((h) => h.value === HORARIOS[0].value);

/** Horario del día de hoy en Nuevo León. La página es estática, así que el día se calcula en el navegador. */
export default function TodayHours() {
  // espacio en blanco mientras tanto, para no enseñar el horario de otro día
  const [value, setValue] = useState(allEqual ? HORARIOS[0].value : "\u00a0");
  useEffect(() => {
    const day = DAYS.indexOf(new Intl.DateTimeFormat("en-US", { timeZone: "America/Monterrey", weekday: "short" }).format(new Date()));
    setValue(HORARIOS.find((h) => h.days.includes(day))?.value ?? "Cerrado");
  }, []);
  return value;
}
