const $ = (id) => document.getElementById(id);

// Navegación entre tres interfaces mediante enlaces.
const pantallas = ["trabajadores", "grupos", "guiada"];
function navegar() {
  const destino = location.hash.slice(1);
  const activa = pantallas.includes(destino) ? destino : pantallas[0];
  pantallas.forEach(id => $(id).hidden = id !== activa);
  document.querySelectorAll("nav a").forEach(a => {
    if (a.hash === "#" + activa) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", navegar);
navegar();

// Segmento 1: recomendación simulada según filtros.
const espacios = {
  "Fútbol": {nombre:"Parque Central", distancia:10},
  "Caminata": {nombre:"Parque del Sol", distancia:15},
  "Vóley": {nombre:"Parque Recreativo", distancia:20}
};
$("buscar").addEventListener("submit", e => {
  e.preventDefault();
  const actividad = $("actividad").value;
  const espacio = espacios[actividad];
  if (espacio.distancia > Number($("distancia").value)) {
    $("parque1").textContent = "Sin resultados";
    $("detalle1").textContent = "Amplía el tiempo máximo de traslado.";
    $("motivo1").textContent = "La opción simulada supera tu límite de distancia.";
    $("estado1").textContent = "No hay espacios compatibles.";
    $("reservar1").disabled = true;
    $("cancelar1").hidden = true;
    return;
  }
  $("parque1").textContent = espacio.nombre;
  $("detalle1").textContent = actividad + " · " + espacio.distancia + " min · " + $("hora").value;
  $("motivo1").textContent = "Sugerido por actividad, cercanía y horario seleccionado.";
  $("estado1").textContent = "Disponible (simulación)";
  $("reservar1").disabled = false;
  $("cancelar1").hidden = true;
});
$("reservar1").addEventListener("click", () => {
  $("estado1").textContent = "✓ Reserva confirmada (simulación).";
  $("reservar1").disabled = true;
  $("cancelar1").hidden = false;
});
$("rechazar1").addEventListener("click", () => {
  $("estado1").textContent = "Sugerencia descartada. Cambia tus preferencias y busca de nuevo.";
  $("reservar1").disabled = true;
  $("cancelar1").hidden = true;
});
$("cancelar1").addEventListener("click", () => {
  $("estado1").textContent = "Reserva cancelada. Espacio disponible.";
  $("reservar1").disabled = false;
  $("cancelar1").hidden = true;
});

// Segmento 2: verificar condiciones antes de reservar.
const recintos = [
  {nombre:"Parque Recreativo", capacidad:15, costo:30, acceso:true},
  {nombre:"Parque del Sol", capacidad:30, costo:45, acceso:true},
  {nombre:"Cancha Municipal", capacidad:12, costo:20, acceso:false}
];
let sugerencia2 = recintos[0];
function recomendarGrupo() {
  const cantidad = Number($("personas").value);
  const presupuesto = Number($("presupuesto").value);
  sugerencia2 = recintos.find(p => p.capacidad >= cantidad && p.costo <= presupuesto && (!$("acceso").checked || p.acceso));
  $("cancelar2").hidden = true;
  $("enlace").hidden = true;
  $("etiquetaEnlace").hidden = true;
  $("reservar2").disabled = !sugerencia2;
  $("compartir").disabled = !sugerencia2;
  if (!sugerencia2) {
    $("parque2").textContent = "Sin resultados";
    $("detalle2").textContent = "Modifica los criterios.";
    $("estado2").textContent = "No hay opciones compatibles.";
    return;
  }
  $("parque2").textContent = sugerencia2.nombre;
  $("detalle2").textContent = "Capacidad: " + sugerencia2.capacidad + " personas · Costo: S/ " + sugerencia2.costo + " · " + (sugerencia2.acceso ? "Todas las edades" : "Solo adultos");
  $("estado2").textContent = "Disponible. Compatible con los criterios indicados.";
}
$("plan").addEventListener("submit", e => { e.preventDefault(); recomendarGrupo(); });
$("plan").addEventListener("input", () => {
  sugerencia2 = null;
  $("reservar2").disabled = true;
  $("compartir").disabled = true;
  $("estado2").textContent = "Criterios modificados. Solicita una nueva sugerencia.";
});
$("reservar2").addEventListener("click", () => {
  if (!sugerencia2) return;
  $("estado2").textContent = "✓ Reserva grupal confirmada (simulación).";
  $("reservar2").disabled = true;
  $("cancelar2").hidden = false;
});
$("cancelar2").addEventListener("click", () => {
  $("estado2").textContent = "Reserva grupal cancelada.";
  $("cancelar2").hidden = true;
  $("reservar2").disabled = !sugerencia2;
});
$("compartir").addEventListener("click", () => {
  const url = new URL(location.href);
  url.hash = "grupos";
  url.searchParams.set("personas", $("personas").value);
  url.searchParams.set("presupuesto", $("presupuesto").value);
  url.searchParams.set("acceso", $("acceso").checked ? "1" : "0");
  $("enlace").value = url.href;
  $("enlace").hidden = false;
  $("etiquetaEnlace").hidden = false;
  $("enlace").focus();
  $("enlace").select();
  $("estado2").textContent = "Enlace de demostración listo para copiar.";
});

// Restablecer criterios de un enlace grupal compartido.
const parametros = new URLSearchParams(location.search);
if (parametros.has("personas") && parametros.has("presupuesto")) {
  $("personas").value = parametros.get("personas");
  $("presupuesto").value = parametros.get("presupuesto");
  $("acceso").checked = parametros.get("acceso") !== "0";
  if ($("plan").checkValidity()) recomendarGrupo();
}

// Segmento 3: asistente simulado y confirmación explícita.
$("voz").addEventListener("click", () => {
  $("espacio").value = "Parque Central";
  $("turno").value = "16:00";
  $("respuesta").textContent = "IA simulada: encontré Parque Central a las 16:00. Puedes corregir los datos.";
  $("guia").hidden = false;
  $("revision").hidden = true;
  $("paso").textContent = "Paso 1 de 2: Elige un espacio.";
  $("estado3").textContent = "";
});
$("manual").addEventListener("click", () => {
  $("respuesta").textContent = "Modo manual. Selecciona el parque y horario.";
  $("guia").hidden = false;
  $("revision").hidden = true;
  $("estado3").textContent = "";
  $("paso").textContent = "Paso 1 de 2: Elige un espacio.";
  $("espacio").focus();
});
$("guia").addEventListener("submit", e => {
  e.preventDefault();
  $("resumen").textContent = $("espacio").value + " · " + $("turno").value;
  $("paso").textContent = "Paso 2 de 2: Revisa y confirma.";
  $("guia").hidden = true;
  $("revision").hidden = false;
  $("confirmar3").disabled = false;
  $("estado3").textContent = "";
  $("confirmar3").focus();
});
$("confirmar3").addEventListener("click", () => {
  $("estado3").textContent = "✓ Reserva confirmada correctamente (simulación).";
  $("confirmar3").disabled = true;
});
$("volver3").addEventListener("click", () => {
  $("revision").hidden = true;
  $("guia").hidden = false;
  $("paso").textContent = "Paso 1 de 2: Elige un espacio.";
  $("estado3").textContent = "";
  $("espacio").focus();
});
$("cancelar3").addEventListener("click", () => {
  $("guia").reset();
  $("guia").hidden = false;
  $("revision").hidden = true;
  $("respuesta").textContent = "";
  $("paso").textContent = "Paso 1 de 2: Elige un espacio.";
  $("estado3").textContent = "Operación cancelada. Puedes comenzar nuevamente.";
});
