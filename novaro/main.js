const API_URL = "http://localhost:3000";

let personas = [];
let operarios = [];
let lotes = [];
let produccion = [];
let maquinas = [];
let pagos = [];
let controlesCalidad = [];
let defectos = [];
let empresasContratantes = [];
let modulos = [];
let operaciones = [];
let recepciones = [];
let referenciasPantalon = [];
let rendimientos = [];


// ============================================================
// FUNCIONES GENERALES
// ============================================================

function escapeHTML(valor) {

    if (valor === null || valor === undefined) {
        return "";
    }

    return String(valor)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function mostrarToast(mensaje) {

    if (typeof window.mostrarToastPersonalizado === "function") {
        window.mostrarToastPersonalizado(mensaje);
        return;
    }

    console.log(mensaje);
}


async function requestAPI(endpoint, opciones = {}) {

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...(opciones.headers || {})
        }
    });

    if (!response.ok) {

        let mensaje = `Error HTTP ${response.status}`;

        try {

            const error = await response.json();

            if (error.message) {
                mensaje = error.message;
            }

        } catch (_) {}

        throw new Error(mensaje);
    }

    const texto = await response.text();

    if (!texto) {
        return null;
    }

    try {
        return JSON.parse(texto);
    } catch (_) {
        return texto;
    }
}


// ============================================================
// PERSONAS
// ============================================================

async function cargarPersonas() {

    try {

        const response = await fetch(`${API_URL}/personas`);

        if (!response.ok) {
            throw new Error("Error al obtener las personas");
        }

        personas = await response.json();

        renderizarPersonas(personas);

        return personas;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar las personas");

    }
}


function renderizarPersonas(lista) {

    const tbody = document.getElementById("tabla-personas");

    if (!tbody) return;

    tbody.innerHTML = "";

    lista.forEach(persona => {

        const fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${escapeHTML(persona.id)}</td>
            <td>${escapeHTML(persona.documento)}</td>
            <td>${escapeHTML(persona.nombres)}</td>
            <td>${escapeHTML(persona.apellidos)}</td>
            <td>${escapeHTML(persona.estado)}</td>
            <td>${escapeHTML(persona.telefono)}</td>
            <td>${escapeHTML(persona.genero)}</td>
            <td>${escapeHTML(persona.id_rol)}</td>
            <td>${escapeHTML(persona.gmail)}</td>
            <td>${escapeHTML(persona.nombre_usuario)}</td>
            <td>${escapeHTML(persona.id_tipo_documento)}</td>

            <td>
                <button onclick="editarPersona('${escapeHTML(persona.id)}')">
                    Editar
                </button>

                <button onclick="eliminarPersona('${escapeHTML(persona.id)}')">
                    Eliminar
                </button>
            </td>
        `;

        tbody.appendChild(fila);
    });
}


async function crearPersona(persona) {

    const response = await fetch(`${API_URL}/personas`, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(persona)

    });

    if (!response.ok) {
        throw new Error("Error al crear la persona");
    }

    return await response.json();
}


async function actualizarPersona(id, persona) {

    const response = await fetch(`${API_URL}/personas/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(persona)

    });

    if (!response.ok) {
        throw new Error("Error al actualizar la persona");
    }

    return await response.json();
}


async function eliminarPersona(id) {

    if (!confirm("¿Deseas eliminar esta persona?")) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/personas/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Error al eliminar la persona");
        }

        alert("Persona eliminada correctamente");

        await cargarPersonas();

    } catch (error) {

        console.error(error);
        alert(error.message);

    }
}


function editarPersona(id) {

    const persona = personas.find(
        persona => String(persona.id) === String(id)
    );

    if (!persona) {

        alert("Persona no encontrada");
        return;

    }

    const campos = {

        "persona-id": persona.id,
        "persona-documento": persona.documento,
        "persona-nombres": persona.nombres,
        "persona-apellidos": persona.apellidos,
        "persona-estado": persona.estado,
        "persona-telefono": persona.telefono,
        "persona-genero": persona.genero,
        "persona-rol": persona.id_rol,
        "persona-gmail": persona.gmail,
        "persona-usuario": persona.nombre_usuario,
        "persona-tipo-documento": persona.id_tipo_documento

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento = document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// OPERARIOS
// ============================================================

async function cargarOperarios() {

    try {

        const response = await fetch(`${API_URL}/operario`);

        if (!response.ok) {
            throw new Error("Error al obtener los operarios");
        }

        operarios = await response.json();

        renderizarOperarios(operarios);

        return operarios;

    } catch (error) {

        console.error(error);
        mostrarToast("No se pudieron cargar los operarios");

    }
}


function renderizarOperarios(lista) {

    const tbody = document.getElementById("tabla-operarios");
    const empty = document.getElementById("operarios-vacio");

    if (!tbody) return;

    tbody.innerHTML = "";

    if (lista.length === 0) {

        if (empty) {
            empty.style.display = "block";
        }

        return;
    }

    if (empty) {
        empty.style.display = "none";
    }

    lista.forEach(operario => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${escapeHTML(operario.id)}</td>
            <td>${escapeHTML(operario.nombres)}</td>
            <td>${escapeHTML(operario.apellidos)}</td>
            <td>${escapeHTML(operario.estado)}</td>
            <td>${escapeHTML(operario.telefono)}</td>
            <td>${escapeHTML(operario.fecha_ingreso)}</td>
            <td>${escapeHTML(operario.fecha_salida ?? "")}</td>
            <td>${escapeHTML(operario.documento)}</td>

            <td>

                <div class="actions">

                    <button
                        class="button edit"
                        onclick='editarOperario(${JSON.stringify(String(operario.id))})'
                    >
                        Editar
                    </button>

                    <button
                        class="button delete"
                        onclick='eliminarOperario(${JSON.stringify(String(operario.id))})'
                    >
                        Eliminar
                    </button>

                </div>

            </td>
        `;

        tbody.appendChild(tr);

    });
}


async function crearOperario(operario) {

    return await requestAPI("/operario", {

        method: "POST",

        body: JSON.stringify(operario)

    });

}


async function actualizarOperario(id, operario) {

    return await requestAPI(`/operario/${id}`, {

        method: "PUT",

        body: JSON.stringify(operario)

    });

}


async function eliminarOperario(id) {

    if (!confirm("¿Deseas eliminar este operario?")) {
        return;
    }

    try {

        await requestAPI(`/operario/${id}`, {
            method: "DELETE"
        });

        mostrarToast("Operario eliminado correctamente");

        await cargarOperarios();

    } catch (error) {

        console.error(error);
        mostrarToast(error.message);

    }
}


function editarOperario(id) {

    const operario = operarios.find(
        operario => String(operario.id) === String(id)
    );

    if (!operario) {

        mostrarToast("Operario no encontrado");
        return;

    }

    const campos = {

        "operario-id": operario.id,
        "operario-nombres": operario.nombres,
        "operario-apellidos": operario.apellidos,
        "operario-estado": operario.estado,
        "operario-telefono": operario.telefono,
        "operario-fecha-ingreso": operario.fecha_ingreso,
        "operario-fecha-salida": operario.fecha_salida ?? "",
        "operario-documento": operario.documento

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento = document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });

    const titulo =
        document.getElementById("operario-modal-title");

    if (titulo) {
        titulo.textContent = "Editar operario";
    }

    const modal =
        document.getElementById("modal-operario");

    if (modal) {
        modal.classList.add("show");
    }
}


// ============================================================
// LOTES
// ============================================================

async function cargarLotes() {

    try {

        const response =
            await fetch(`${API_URL}/lote_produccion`);

        if (!response.ok) {
            throw new Error("Error al obtener los lotes");
        }

        lotes = await response.json();

        renderizarLotes(lotes);

        return lotes;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar los lotes");

    }
}


function renderizarLotes(lista) {

    const tbody =
        document.getElementById("tabla-lotes");

    if (!tbody) return;

    tbody.innerHTML = "";

    lista.forEach(lote => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${escapeHTML(lote.id)}</td>
            <td>${escapeHTML(lote.fecha_recepcion)}</td>
            <td>${escapeHTML(lote.fecha_entrega)}</td>
            <td>${escapeHTML(lote.cantidad_prendas)}</td>
            <td>${escapeHTML(lote.estado_lote)}</td>
            <td>${escapeHTML(lote.observaciones)}</td>
            <td>${escapeHTML(lote.id_referencia)}</td>
            <td>${escapeHTML(lote.id_empresa)}</td>
            <td>${escapeHTML(lote.id_supervisor)}</td>

            <td>

                <button onclick='editarLote(${JSON.stringify(String(lote.id))})'>
                    Editar
                </button>

                <button onclick='eliminarLote(${JSON.stringify(String(lote.id))})'>
                    Eliminar
                </button>

            </td>
        `;

        tbody.appendChild(tr);

    });
}


async function crearLote(lote) {

    return await requestAPI("/lote_produccion", {

        method: "POST",

        body: JSON.stringify(lote)

    });

}


async function actualizarLote(id, lote) {

    return await requestAPI(`/lote_produccion/${id}`, {

        method: "PUT",

        body: JSON.stringify(lote)

    });

}


async function eliminarLote(id) {

    if (!confirm("¿Deseas eliminar este lote?")) {
        return;
    }

    try {

        await requestAPI(`/lote_produccion/${id}`, {
            method: "DELETE"
        });

        alert("Lote eliminado correctamente");

        await cargarLotes();

    } catch (error) {

        console.error(error);
        alert(error.message);

    }
}


function editarLote(id) {

    const lote = lotes.find(
        lote => String(lote.id) === String(id)
    );

    if (!lote) {

        alert("Lote no encontrado");
        return;

    }

    const campos = {

        "lote-id": lote.id,
        "lote-fecha-recepcion": lote.fecha_recepcion,
        "lote-fecha-entrega": lote.fecha_entrega,
        "lote-cantidad-prendas": lote.cantidad_prendas,
        "lote-estado": lote.estado_lote,
        "lote-observaciones": lote.observaciones,
        "lote-referencia": lote.id_referencia,
        "lote-empresa": lote.id_empresa,
        "lote-supervisor": lote.id_supervisor

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// PAGOS
// ============================================================

async function cargarPagos() {

    try {

        const response =
            await fetch(`${API_URL}/pagos`);

        if (!response.ok) {
            throw new Error("Error al obtener los pagos");
        }

        pagos = await response.json();

        renderizarPagos(pagos);

        return pagos;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar los pagos");

    }
}


function renderizarPagos(lista) {

    const tbody =
        document.getElementById("tabla-pagos");

    if (!tbody) return;

    tbody.innerHTML = "";

    lista.forEach(pago => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${escapeHTML(pago.id)}</td>
            <td>${escapeHTML(pago.cantidad)}</td>
            <td>${escapeHTML(pago.estado)}</td>
            <td>${escapeHTML(pago.metodo)}</td>
            <td>${escapeHTML(pago.rendimiento)}</td>
            <td>${escapeHTML(pago.id_operario)}</td>

            <td>

                <button onclick='editarPago(${JSON.stringify(String(pago.id))})'>
                    Editar
                </button>

                <button onclick='eliminarPago(${JSON.stringify(String(pago.id))})'>
                    Eliminar
                </button>

            </td>
        `;

        tbody.appendChild(tr);

    });
}


async function crearPago(pago) {

    return await requestAPI("/pagos", {

        method: "POST",

        body: JSON.stringify(pago)

    });

}


async function actualizarPago(id, pago) {

    return await requestAPI(`/pagos/${id}`, {

        method: "PUT",

        body: JSON.stringify(pago)

    });

}


async function eliminarPago(id) {

    if (!confirm("¿Deseas eliminar este pago?")) {
        return;
    }

    try {

        await requestAPI(`/pagos/${id}`, {
            method: "DELETE"
        });

        alert("Pago eliminado correctamente");

        await cargarPagos();

    } catch (error) {

        console.error(error);
        alert(error.message);

    }
}


function editarPago(id) {

    const pago = pagos.find(
        pago => String(pago.id) === String(id)
    );

    if (!pago) {

        alert("Pago no encontrado");
        return;

    }

    const campos = {

        "pago-id": pago.id,
        "pago-cantidad": pago.cantidad,
        "pago-estado": pago.estado,
        "pago-metodo": pago.metodo,
        "pago-rendimiento": pago.rendimiento,
        "pago-operario": pago.id_operario

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// PRODUCCIÓN
// ============================================================

async function cargarProduccion() {

    try {

        const response =
            await fetch(`${API_URL}/produccion`);

        if (!response.ok) {
            throw new Error("Error al obtener la producción");
        }

        produccion = await response.json();

        renderizarProduccion(produccion);

        return produccion;

    } catch (error) {

        console.error(error);
        alert("No se pudo cargar la producción");

    }
}


function renderizarProduccion(lista) {

    const tbody =
        document.getElementById("tabla-produccion");

    if (!tbody) return;

    tbody.innerHTML = "";

    lista.forEach(item => {

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${escapeHTML(item.id)}</td>
            <td>${escapeHTML(item.fecha_inicio)}</td>
            <td>${escapeHTML(item.fecha_fin)}</td>
            <td>${escapeHTML(item.cantidad_realizada)}</td>
            <td>${escapeHTML(item.cantidad_rechazada)}</td>
            <td>${escapeHTML(item.estado)}</td>
            <td>${escapeHTML(item.pago_calculated)}</td>
            <td>${escapeHTML(item.id_lote)}</td>
            <td>${escapeHTML(item.id_operario)}</td>
            <td>${escapeHTML(item.id_operacion)}</td>

            <td>

                <button onclick='editarProduccion(${JSON.stringify(String(item.id))})'>
                    Editar
                </button>

                <button onclick='eliminarProduccion(${JSON.stringify(String(item.id))})'>
                    Eliminar
                </button>

            </td>
        `;

        tbody.appendChild(tr);

    });
}


async function crearProduccion(item) {

    return await requestAPI("/produccion", {

        method: "POST",

        body: JSON.stringify(item)

    });

}


async function actualizarProduccion(id, item) {

    return await requestAPI(`/produccion/${id}`, {

        method: "PUT",

        body: JSON.stringify(item)

    });

}


async function eliminarProduccion(id) {

    if (!confirm(
        "¿Deseas eliminar este registro de producción?"
    )) {
        return;
    }

    try {

        await requestAPI(`/produccion/${id}`, {
            method: "DELETE"
        });

        alert("Registro eliminado correctamente");

        await cargarProduccion();

    } catch (error) {

        console.error(error);
        alert(error.message);

    }
}


function editarProduccion(id) {

    const item = produccion.find(
        item => String(item.id) === String(id)
    );

    if (!item) {

        alert("Registro de producción no encontrado");
        return;

    }

    const campos = {

        "produccion-id": item.id,
        "produccion-fecha-inicio": item.fecha_inicio,
        "produccion-fecha-fin": item.fecha_fin,
        "produccion-cantidad-realizada":
            item.cantidad_realizada,
        "produccion-cantidad-rechazada":
            item.cantidad_rechazada,
        "produccion-estado": item.estado,
        "produccion-pago": item.pago_calculated,
        "produccion-lote": item.id_lote,
        "produccion-operario": item.id_operario,
        "produccion-operacion": item.id_operacion

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// MÁQUINAS
// ============================================================

async function cargarMaquinas() {

    try {

        maquinas =
            await requestAPI("/maquina");

        renderizarMaquinas();

        return maquinas;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar las máquinas");

    }
}


function renderizarMaquinas() {

    const tabla =
        document.getElementById("tabla-maquinas");

    if (!tabla) return;

    tabla.innerHTML = "";

    maquinas.forEach(maquina => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(maquina.id)}</td>
                <td>${escapeHTML(maquina.codigo_maquina)}</td>
                <td>${escapeHTML(maquina.tipo_maquina)}</td>
                <td>${escapeHTML(maquina.estado)}</td>
                <td>${escapeHTML(maquina.condiciones)}</td>
                <td>${escapeHTML(maquina.id_modulo)}</td>

                <td>

                    <button onclick="editarMaquina('${escapeHTML(maquina.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarMaquina('${escapeHTML(maquina.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearMaquina() {

    const nuevaMaquina = {

        codigo_maquina:
            document.getElementById("maquina-codigo")?.value || "",

        tipo_maquina:
            document.getElementById("maquina-tipo")?.value || "",

        estado:
            document.getElementById("maquina-estado")?.value || "",

        condiciones:
            document.getElementById("maquina-condiciones")?.value || "",

        id_modulo:
            Number(
                document.getElementById("maquina-modulo")?.value || 0
            )

    };

    await requestAPI("/maquina", {

        method: "POST",

        body: JSON.stringify(nuevaMaquina)

    });

    await cargarMaquinas();
}


async function actualizarMaquina(id) {

    const maquinaActualizada = {

        id,

        codigo_maquina:
            document.getElementById("maquina-codigo")?.value || "",

        tipo_maquina:
            document.getElementById("maquina-tipo")?.value || "",

        estado:
            document.getElementById("maquina-estado")?.value || "",

        condiciones:
            document.getElementById("maquina-condiciones")?.value || "",

        id_modulo:
            Number(
                document.getElementById("maquina-modulo")?.value || 0
            )

    };

    await requestAPI(`/maquina/${id}`, {

        method: "PUT",

        body: JSON.stringify(maquinaActualizada)

    });

    await cargarMaquinas();
}


async function eliminarMaquina(id) {

    if (!confirm("¿Deseas eliminar esta máquina?")) {
        return;
    }

    await requestAPI(`/maquina/${id}`, {
        method: "DELETE"
    });

    await cargarMaquinas();
}


function editarMaquina(id) {

    const maquina =
        maquinas.find(m => String(m.id) === String(id));

    if (!maquina) return;

    const campos = {

        "maquina-codigo": maquina.codigo_maquina,
        "maquina-tipo": maquina.tipo_maquina,
        "maquina-estado": maquina.estado,
        "maquina-condiciones": maquina.condiciones,
        "maquina-modulo": maquina.id_modulo

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// CONTROL DE CALIDAD
// ============================================================

async function cargarControlesCalidad() {

    try {

        controlesCalidad =
            await requestAPI("/control_calidad");

        renderizarControlesCalidad();

        return controlesCalidad;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar los controles de calidad");

    }
}


function renderizarControlesCalidad() {

    const tabla =
        document.getElementById("tabla-control-calidad");

    if (!tabla) return;

    tabla.innerHTML = "";

    controlesCalidad.forEach(control => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(control.id)}</td>
                <td>${escapeHTML(control.fecha_revision)}</td>
                <td>${escapeHTML(control.cantidad_revisada)}</td>
                <td>${escapeHTML(control.cantidad_rechazada)}</td>
                <td>${escapeHTML(control.observaciones)}</td>
                <td>${escapeHTML(control.id_lote)}</td>
                <td>${escapeHTML(control.id_operacion)}</td>

                <td>

                    <button onclick="editarControlCalidad('${escapeHTML(control.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarControlCalidad('${escapeHTML(control.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearControlCalidad() {

    const nuevoControl = {

        fecha_revision:
            document.getElementById("calidad-fecha")?.value || "",

        cantidad_revisada:
            Number(
                document.getElementById(
                    "calidad-cantidad-revisada"
                )?.value || 0
            ),

        cantidad_rechazada:
            Number(
                document.getElementById(
                    "calidad-cantidad-rechazada"
                )?.value || 0
            ),

        observaciones:
            document.getElementById(
                "calidad-observaciones"
            )?.value || "",

        id_lote:
            Number(
                document.getElementById(
                    "calidad-lote"
                )?.value || 0
            ),

        id_operacion:
            Number(
                document.getElementById(
                    "calidad-operacion"
                )?.value || 0
            )

    };

    await requestAPI("/control_calidad", {

        method: "POST",

        body: JSON.stringify(nuevoControl)

    });

    await cargarControlesCalidad();
}


async function actualizarControlCalidad(id) {

    const controlActualizado = {

        id,

        fecha_revision:
            document.getElementById("calidad-fecha")?.value || "",

        cantidad_revisada:
            Number(
                document.getElementById(
                    "calidad-cantidad-revisada"
                )?.value || 0
            ),

        cantidad_rechazada:
            Number(
                document.getElementById(
                    "calidad-cantidad-rechazada"
                )?.value || 0
            ),

        observaciones:
            document.getElementById(
                "calidad-observaciones"
            )?.value || "",

        id_lote:
            Number(
                document.getElementById(
                    "calidad-lote"
                )?.value || 0
            ),

        id_operacion:
            Number(
                document.getElementById(
                    "calidad-operacion"
                )?.value || 0
            )

    };

    await requestAPI(`/control_calidad/${id}`, {

        method: "PUT",

        body: JSON.stringify(controlActualizado)

    });

    await cargarControlesCalidad();
}


async function eliminarControlCalidad(id) {

    await requestAPI(`/control_calidad/${id}`, {
        method: "DELETE"
    });

    await cargarControlesCalidad();
}


function editarControlCalidad(id) {

    const control =
        controlesCalidad.find(
            c => String(c.id) === String(id)
        );

    if (!control) return;

    const campos = {

        "calidad-fecha": control.fecha_revision,

        "calidad-cantidad-revisada":
            control.cantidad_revisada,

        "calidad-cantidad-rechazada":
            control.cantidad_rechazada,

        "calidad-observaciones":
            control.observaciones,

        "calidad-lote":
            control.id_lote,

        "calidad-operacion":
            control.id_operacion

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// DEFECTOS
// ============================================================

async function cargarDefectos() {

    try {

        defectos =
            await requestAPI("/defecto");

        renderizarDefectos();

        return defectos;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar los defectos");

    }
}


function renderizarDefectos() {

    const tabla =
        document.getElementById("tabla-defectos");

    if (!tabla) return;

    tabla.innerHTML = "";

    defectos.forEach(defecto => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(defecto.id)}</td>
                <td>${escapeHTML(defecto.nombre_defecto)}</td>
                <td>${escapeHTML(defecto.descripcion)}</td>
                <td>${escapeHTML(defecto.tipo_defecto)}</td>
                <td>${escapeHTML(defecto.arreglo)}</td>
                <td>${escapeHTML(defecto.id_control)}</td>
                <td>${escapeHTML(defecto.id_lote)}</td>
                <td>${escapeHTML(defecto.id_supervisor)}</td>

                <td>

                    <button onclick="editarDefecto('${escapeHTML(defecto.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarDefecto('${escapeHTML(defecto.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearDefecto() {

    const nuevoDefecto = {

        nombre_defecto:
            document.getElementById("defecto-nombre")?.value || "",

        descripcion:
            document.getElementById("defecto-descripcion")?.value || "",

        tipo_defecto:
            document.getElementById("defecto-tipo")?.value || "",

        arreglo:
            document.getElementById("defecto-arreglo")?.value || "",

        id_control:
            Number(
                document.getElementById("defecto-control")?.value || 0
            ),

        id_lote:
            Number(
                document.getElementById("defecto-lote")?.value || 0
            ),

        id_supervisor:
            document.getElementById("defecto-supervisor")?.value || ""

    };

    await requestAPI("/defecto", {

        method: "POST",

        body: JSON.stringify(nuevoDefecto)

    });

    await cargarDefectos();
}


async function actualizarDefecto(id) {

    const defectoActualizado = {

        id,

        nombre_defecto:
            document.getElementById("defecto-nombre")?.value || "",

        descripcion:
            document.getElementById("defecto-descripcion")?.value || "",

        tipo_defecto:
            document.getElementById("defecto-tipo")?.value || "",

        arreglo:
            document.getElementById("defecto-arreglo")?.value || "",

        id_control:
            Number(
                document.getElementById("defecto-control")?.value || 0
            ),

        id_lote:
            Number(
                document.getElementById("defecto-lote")?.value || 0
            ),

        id_supervisor:
            document.getElementById("defecto-supervisor")?.value || ""

    };

    await requestAPI(`/defecto/${id}`, {

        method: "PUT",

        body: JSON.stringify(defectoActualizado)

    });

    await cargarDefectos();
}


async function eliminarDefecto(id) {

    await requestAPI(`/defecto/${id}`, {
        method: "DELETE"
    });

    await cargarDefectos();
}


function editarDefecto(id) {

    const defecto =
        defectos.find(
            d => String(d.id) === String(id)
        );

    if (!defecto) return;

    const campos = {

        "defecto-nombre":
            defecto.nombre_defecto,

        "defecto-descripcion":
            defecto.descripcion,

        "defecto-tipo":
            defecto.tipo_defecto,

        "defecto-arreglo":
            defecto.arreglo,

        "defecto-control":
            defecto.id_control,

        "defecto-lote":
            defecto.id_lote,

        "defecto-supervisor":
            defecto.id_supervisor

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// EMPRESAS CONTRATANTES
// ============================================================

async function cargarEmpresasContratantes() {

    try {

        empresasContratantes =
            await requestAPI("/empresa_contratante");

        renderizarEmpresasContratantes();

        return empresasContratantes;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar las empresas");

    }
}


function renderizarEmpresasContratantes() {

    const tabla =
        document.getElementById(
            "tabla-empresas-contratantes"
        );

    if (!tabla) return;

    tabla.innerHTML = "";

    empresasContratantes.forEach(empresa => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(empresa.id)}</td>
                <td>${escapeHTML(empresa.nombre_empresa)}</td>
                <td>${escapeHTML(empresa.nit)}</td>
                <td>${escapeHTML(empresa.telefono)}</td>
                <td>${escapeHTML(empresa.correo)}</td>

                <td>

                    <button onclick="editarEmpresaContratante('${escapeHTML(empresa.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarEmpresaContratante('${escapeHTML(empresa.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearEmpresaContratante() {

    const nuevaEmpresa = {

        nombre_empresa:
            document.getElementById("empresa-nombre")?.value || "",

        nit:
            document.getElementById("empresa-nit")?.value || "",

        telefono:
            document.getElementById("empresa-telefono")?.value || "",

        correo:
            document.getElementById("empresa-correo")?.value || ""

    };

    await requestAPI("/empresa_contratante", {

        method: "POST",

        body: JSON.stringify(nuevaEmpresa)

    });

    await cargarEmpresasContratantes();
}


async function actualizarEmpresaContratante(id) {

    const empresaActualizada = {

        id,

        nombre_empresa:
            document.getElementById("empresa-nombre")?.value || "",

        nit:
            document.getElementById("empresa-nit")?.value || "",

        telefono:
            document.getElementById("empresa-telefono")?.value || "",

        correo:
            document.getElementById("empresa-correo")?.value || ""

    };

    await requestAPI(`/empresa_contratante/${id}`, {

        method: "PUT",

        body: JSON.stringify(empresaActualizada)

    });

    await cargarEmpresasContratantes();
}


async function eliminarEmpresaContratante(id) {

    await requestAPI(`/empresa_contratante/${id}`, {
        method: "DELETE"
    });

    await cargarEmpresasContratantes();
}


function editarEmpresaContratante(id) {

    const empresa =
        empresasContratantes.find(
            e => String(e.id) === String(id)
        );

    if (!empresa) return;

    const campos = {

        "empresa-nombre":
            empresa.nombre_empresa,

        "empresa-nit":
            empresa.nit,

        "empresa-telefono":
            empresa.telefono,

        "empresa-correo":
            empresa.correo

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// MÓDULOS
// ============================================================

async function cargarModulos() {

    try {

        modulos =
            await requestAPI("/modulo");

        renderizarModulos();

        return modulos;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar los módulos");

    }
}


function renderizarModulos() {

    const tabla =
        document.getElementById("tabla-modulos");

    if (!tabla) return;

    tabla.innerHTML = "";

    modulos.forEach(modulo => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(modulo.id)}</td>
                <td>${escapeHTML(modulo.codigo_maquina)}</td>
                <td>${escapeHTML(modulo.nombre_modulo)}</td>
                <td>${escapeHTML(modulo.descripcion)}</td>

                <td>

                    <button onclick="editarModulo('${escapeHTML(modulo.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarModulo('${escapeHTML(modulo.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearModulo() {

    const nuevoModulo = {

        codigo_maquina:
            document.getElementById(
                "modulo-codigo-maquina"
            )?.value || "",

        nombre_modulo:
            document.getElementById(
                "modulo-nombre"
            )?.value || "",

        descripcion:
            document.getElementById(
                "modulo-descripcion"
            )?.value || ""

    };

    await requestAPI("/modulo", {

        method: "POST",

        body: JSON.stringify(nuevoModulo)

    });

    await cargarModulos();
}


async function actualizarModulo(id) {

    const moduloActualizado = {

        id,

        codigo_maquina:
            document.getElementById(
                "modulo-codigo-maquina"
            )?.value || "",

        nombre_modulo:
            document.getElementById(
                "modulo-nombre"
            )?.value || "",

        descripcion:
            document.getElementById(
                "modulo-descripcion"
            )?.value || ""

    };

    await requestAPI(`/modulo/${id}`, {

        method: "PUT",

        body: JSON.stringify(moduloActualizado)

    });

    await cargarModulos();
}


async function eliminarModulo(id) {

    await requestAPI(`/modulo/${id}`, {
        method: "DELETE"
    });

    await cargarModulos();
}


function editarModulo(id) {

    const modulo =
        modulos.find(
            m => String(m.id) === String(id)
        );

    if (!modulo) return;

    const campos = {

        "modulo-codigo-maquina":
            modulo.codigo_maquina,

        "modulo-nombre":
            modulo.nombre_modulo,

        "modulo-descripcion":
            modulo.descripcion

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// OPERACIONES
// ============================================================

async function cargarOperaciones() {

    try {

        operaciones =
            await requestAPI("/operacion");

        renderizarOperaciones();

        return operaciones;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar las operaciones");

    }
}


function renderizarOperaciones() {

    const tabla =
        document.getElementById("tabla-operaciones");

    if (!tabla) return;

    tabla.innerHTML = "";

    operaciones.forEach(operacion => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(operacion.id)}</td>
                <td>${escapeHTML(operacion.nombre_operacion)}</td>
                <td>${escapeHTML(operacion.descripcion)}</td>
                <td>${escapeHTML(operacion.precio)}</td>

                <td>

                    <button onclick="editarOperacion('${escapeHTML(operacion.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarOperacion('${escapeHTML(operacion.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearOperacion() {

    const nuevaOperacion = {

        nombre_operacion:
            document.getElementById(
                "operacion-nombre"
            )?.value || "",

        descripcion:
            document.getElementById(
                "operacion-descripcion"
            )?.value || "",

        precio:
            Number(
                document.getElementById(
                    "operacion-precio"
                )?.value || 0
            )

    };

    await requestAPI("/operacion", {

        method: "POST",

        body: JSON.stringify(nuevaOperacion)

    });

    await cargarOperaciones();
}


async function actualizarOperacion(id) {

    const operacionActualizada = {

        id,

        nombre_operacion:
            document.getElementById(
                "operacion-nombre"
            )?.value || "",

        descripcion:
            document.getElementById(
                "operacion-descripcion"
            )?.value || "",

        precio:
            Number(
                document.getElementById(
                    "operacion-precio"
                )?.value || 0
            )

    };

    await requestAPI(`/operacion/${id}`, {

        method: "PUT",

        body: JSON.stringify(operacionActualizada)

    });

    await cargarOperaciones();
}


async function eliminarOperacion(id) {

    await requestAPI(`/operacion/${id}`, {
        method: "DELETE"
    });

    await cargarOperaciones();
}


function editarOperacion(id) {

    const operacion =
        operaciones.find(
            o => String(o.id) === String(id)
        );

    if (!operacion) return;

    const campos = {

        "operacion-nombre":
            operacion.nombre_operacion,

        "operacion-descripcion":
            operacion.descripcion,

        "operacion-precio":
            operacion.precio

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// RECEPCIONES
// ============================================================

async function cargarRecepciones() {

    try {

        recepciones =
            await requestAPI("/recepcion");

        renderizarRecepciones();

        return recepciones;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar las recepciones");

    }
}


function renderizarRecepciones() {

    const tabla =
        document.getElementById("tabla-recepciones");

    if (!tabla) return;

    tabla.innerHTML = "";

    recepciones.forEach(recepcion => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(recepcion.id)}</td>
                <td>${escapeHTML(recepcion.id_personas)}</td>
                <td>${escapeHTML(recepcion.telefonos)}</td>
                <td>${escapeHTML(recepcion.nit)}</td>
                <td>${escapeHTML(recepcion.cantidad)}</td>
                <td>${escapeHTML(recepcion.observaciones)}</td>
                <td>${escapeHTML(recepcion.id_empresa)}</td>

                <td>

                    <button onclick="editarRecepcion('${escapeHTML(recepcion.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarRecepcion('${escapeHTML(recepcion.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearRecepcion() {

    const nuevaRecepcion = {

        id_personas:
            document.getElementById(
                "recepcion-persona"
            )?.value || "",

        telefonos:
            document.getElementById(
                "recepcion-telefono"
            )?.value || "",

        nit:
            document.getElementById(
                "recepcion-nit"
            )?.value || "",

        cantidad:
            Number(
                document.getElementById(
                    "recepcion-cantidad"
                )?.value || 0
            ),

        observaciones:
            document.getElementById(
                "recepcion-observaciones"
            )?.value || "",

        id_empresa:
            document.getElementById(
                "recepcion-empresa"
            )?.value || ""

    };

    await requestAPI("/recepcion", {

        method: "POST",

        body: JSON.stringify(nuevaRecepcion)

    });

    await cargarRecepciones();
}


async function actualizarRecepcion(id) {

    const recepcionActualizada = {

        id,

        id_personas:
            document.getElementById(
                "recepcion-persona"
            )?.value || "",

        telefonos:
            document.getElementById(
                "recepcion-telefono"
            )?.value || "",

        nit:
            document.getElementById(
                "recepcion-nit"
            )?.value || "",

        cantidad:
            Number(
                document.getElementById(
                    "recepcion-cantidad"
                )?.value || 0
            ),

        observaciones:
            document.getElementById(
                "recepcion-observaciones"
            )?.value || "",

        id_empresa:
            document.getElementById(
                "recepcion-empresa"
            )?.value || ""

    };

    await requestAPI(`/recepcion/${id}`, {

        method: "PUT",

        body: JSON.stringify(recepcionActualizada)

    });

    await cargarRecepciones();
}


async function eliminarRecepcion(id) {

    await requestAPI(`/recepcion/${id}`, {
        method: "DELETE"
    });

    await cargarRecepciones();
}


function editarRecepcion(id) {

    const recepcion =
        recepciones.find(
            r => String(r.id) === String(id)
        );

    if (!recepcion) return;

    const campos = {

        "recepcion-persona":
            recepcion.id_personas,

        "recepcion-telefono":
            recepcion.telefonos,

        "recepcion-nit":
            recepcion.nit,

        "recepcion-cantidad":
            recepcion.cantidad,

        "recepcion-observaciones":
            recepcion.observaciones,

        "recepcion-empresa":
            recepcion.id_empresa

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// REFERENCIAS DE PANTALÓN
// ============================================================

async function cargarReferenciasPantalon() {

    try {

        referenciasPantalon =
            await requestAPI("/referencia_pantalon");

        renderizarReferenciasPantalon();

        return referenciasPantalon;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar las referencias");

    }
}


function renderizarReferenciasPantalon() {

    const tabla =
        document.getElementById(
            "tabla-referencias-pantalon"
        );

    if (!tabla) return;

    tabla.innerHTML = "";

    referenciasPantalon.forEach(referencia => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(referencia.id)}</td>
                <td>${escapeHTML(referencia.codigo_referencia)}</td>
                <td>${escapeHTML(referencia.nombre_referencia)}</td>
                <td>${escapeHTML(referencia.descripcion)}</td>
                <td>${escapeHTML(referencia.observaciones)}</td>

                <td>

                    <button onclick="editarReferenciaPantalon('${escapeHTML(referencia.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarReferenciaPantalon('${escapeHTML(referencia.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearReferenciaPantalon() {

    const nuevaReferencia = {

        codigo_referencia:
            document.getElementById(
                "referencia-codigo"
            )?.value || "",

        nombre_referencia:
            document.getElementById(
                "referencia-nombre"
            )?.value || "",

        descripcion:
            document.getElementById(
                "referencia-descripcion"
            )?.value || "",

        observaciones:
            document.getElementById(
                "referencia-observaciones"
            )?.value || ""

    };

    await requestAPI("/referencia_pantalon", {

        method: "POST",

        body: JSON.stringify(nuevaReferencia)

    });

    await cargarReferenciasPantalon();
}


async function actualizarReferenciaPantalon(id) {

    const referenciaActualizada = {

        id,

        codigo_referencia:
            document.getElementById(
                "referencia-codigo"
            )?.value || "",

        nombre_referencia:
            document.getElementById(
                "referencia-nombre"
            )?.value || "",

        descripcion:
            document.getElementById(
                "referencia-descripcion"
            )?.value || "",

        observaciones:
            document.getElementById(
                "referencia-observaciones"
            )?.value || ""

    };

    await requestAPI(
        `/referencia_pantalon/${id}`,
        {
            method: "PUT",
            body: JSON.stringify(referenciaActualizada)
        }
    );

    await cargarReferenciasPantalon();
}


async function eliminarReferenciaPantalon(id) {

    await requestAPI(
        `/referencia_pantalon/${id}`,
        {
            method: "DELETE"
        }
    );

    await cargarReferenciasPantalon();
}


function editarReferenciaPantalon(id) {

    const referencia =
        referenciasPantalon.find(
            r => String(r.id) === String(id)
        );

    if (!referencia) return;

    const campos = {

        "referencia-codigo":
            referencia.codigo_referencia,

        "referencia-nombre":
            referencia.nombre_referencia,

        "referencia-descripcion":
            referencia.descripcion,

        "referencia-observaciones":
            referencia.observaciones

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// RENDIMIENTOS
// ============================================================

async function cargarRendimientos() {

    try {

        rendimientos =
            await requestAPI("/rendimiento");

        renderizarRendimientos();

        return rendimientos;

    } catch (error) {

        console.error(error);
        alert("No se pudieron cargar los rendimientos");

    }
}


function renderizarRendimientos() {

    const tabla =
        document.getElementById("tabla-rendimientos");

    if (!tabla) return;

    tabla.innerHTML = "";

    rendimientos.forEach(rendimiento => {

        tabla.innerHTML += `
            <tr>

                <td>${escapeHTML(rendimiento.id)}</td>
                <td>${escapeHTML(rendimiento.fecha_hora)}</td>
                <td>${escapeHTML(rendimiento.cantidad_realizada)}</td>
                <td>${escapeHTML(rendimiento.hora_inicio)}</td>
                <td>${escapeHTML(rendimiento.hora_fin)}</td>
                <td>${escapeHTML(rendimiento.descripcion)}</td>
                <td>${escapeHTML(rendimiento.cantidad_rechazada)}</td>
                <td>${escapeHTML(rendimiento.id_maquina)}</td>
                <td>${escapeHTML(rendimiento.id_operario)}</td>

                <td>

                    <button onclick="editarRendimiento('${escapeHTML(rendimiento.id)}')">
                        Editar
                    </button>

                    <button onclick="eliminarRendimiento('${escapeHTML(rendimiento.id)}')">
                        Eliminar
                    </button>

                </td>

            </tr>
        `;

    });
}


async function crearRendimiento() {

    const nuevoRendimiento = {

        fecha_hora:
            document.getElementById(
                "rendimiento-fecha-hora"
            )?.value || "",

        cantidad_realizada:
            Number(
                document.getElementById(
                    "rendimiento-cantidad-realizada"
                )?.value || 0
            ),

        hora_inicio:
            document.getElementById(
                "rendimiento-hora-inicio"
            )?.value || "",

        hora_fin:
            document.getElementById(
                "rendimiento-hora-fin"
            )?.value || "",

        descripcion:
            document.getElementById(
                "rendimiento-descripcion"
            )?.value || "",

        cantidad_rechazada:
            Number(
                document.getElementById(
                    "rendimiento-cantidad-rechazada"
                )?.value || 0
            ),

        id_maquina:
            Number(
                document.getElementById(
                    "rendimiento-maquina"
                )?.value || 0
            ),

        id_operario:
            document.getElementById(
                "rendimiento-operario"
            )?.value || ""

    };

    await requestAPI("/rendimiento", {

        method: "POST",

        body: JSON.stringify(nuevoRendimiento)

    });

    await cargarRendimientos();
}


async function actualizarRendimiento(id) {

    const rendimientoActualizado = {

        id,

        fecha_hora:
            document.getElementById(
                "rendimiento-fecha-hora"
            )?.value || "",

        cantidad_realizada:
            Number(
                document.getElementById(
                    "rendimiento-cantidad-realizada"
                )?.value || 0
            ),

        hora_inicio:
            document.getElementById(
                "rendimiento-hora-inicio"
            )?.value || "",

        hora_fin:
            document.getElementById(
                "rendimiento-hora-fin"
            )?.value || "",

        descripcion:
            document.getElementById(
                "rendimiento-descripcion"
            )?.value || "",

        cantidad_rechazada:
            Number(
                document.getElementById(
                    "rendimiento-cantidad-rechazada"
                )?.value || 0
            ),

        id_maquina:
            Number(
                document.getElementById(
                    "rendimiento-maquina"
                )?.value || 0
            ),

        id_operario:
            document.getElementById(
                "rendimiento-operario"
            )?.value || ""

    };

    await requestAPI(`/rendimiento/${id}`, {

        method: "PUT",

        body: JSON.stringify(rendimientoActualizado)

    });

    await cargarRendimientos();
}


async function eliminarRendimiento(id) {

    await requestAPI(`/rendimiento/${id}`, {
        method: "DELETE"
    });

    await cargarRendimientos();
}


function editarRendimiento(id) {

    const rendimiento =
        rendimientos.find(
            r => String(r.id) === String(id)
        );

    if (!rendimiento) return;

    const campos = {

        "rendimiento-fecha-hora":
            rendimiento.fecha_hora,

        "rendimiento-cantidad-realizada":
            rendimiento.cantidad_realizada,

        "rendimiento-hora-inicio":
            rendimiento.hora_inicio,

        "rendimiento-hora-fin":
            rendimiento.hora_fin,

        "rendimiento-descripcion":
            rendimiento.descripcion,

        "rendimiento-cantidad-rechazada":
            rendimiento.cantidad_rechazada,

        "rendimiento-maquina":
            rendimiento.id_maquina,

        "rendimiento-operario":
            rendimiento.id_operario

    };

    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (elemento) {
            elemento.value = valor ?? "";
        }

    });
}


// ============================================================
// EMPLEADO ACTUAL
// ============================================================

let empleadoActual = null;


async function obtenerEmpleadoActual() {

    if (empleadoActual) {
        return empleadoActual;
    }

    const fuentes = [
        localStorage.getItem("empleado"),
        localStorage.getItem("usuario"),
        localStorage.getItem("operario"),
        sessionStorage.getItem("empleado"),
        sessionStorage.getItem("usuario"),
        sessionStorage.getItem("operario")
    ];

    let datosSesion = null;

    for (const fuente of fuentes) {
        if (!fuente) continue;

        try {
            const datos = JSON.parse(fuente);
            if (datos && typeof datos === "object") {
                datosSesion = datos;
                break;
            }
        } catch (_) {
            if (fuente.trim()) {
                datosSesion = { id: fuente.trim() };
                break;
            }
        }
    }

    if (!datosSesion) {
        return null;
    }

    // Si la sesión ya contiene el objeto de operario OP-xxx,
    // lo usamos directamente.
    if (
        typeof datosSesion.id === "string" &&
        datosSesion.id.toUpperCase().startsWith("OP-")
    ) {
        empleadoActual = datosSesion;
        return empleadoActual;
    }

    const idOperario =
        datosSesion.id_operario ||
        datosSesion.operario_id ||
        datosSesion.idOperario ||
        (typeof datosSesion.operario === "object" && datosSesion.operario
            ? datosSesion.operario.id
            : datosSesion.operario);

    try {
        const respuesta = await fetch(`${API_URL}/operario`);
        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const lista = await respuesta.json();
        if (!Array.isArray(lista)) {
            return null;
        }

        let encontrado = null;

        // Primero intentamos por el id de operario.
        if (idOperario) {
            encontrado = lista.find(o =>
                String(o.id) === String(idOperario) ||
                String(o.id_operario) === String(idOperario)
            );
        }

        // Si la sesión trae el documento de la persona, buscamos
        // directamente la relación persona -> operario.
        if (!encontrado) {
            const documento =
                datosSesion.documento ||
                datosSesion.id_persona ||
                datosSesion.persona_id ||
                datosSesion.personaId ||
                (typeof datosSesion.persona === "object" && datosSesion.persona
                    ? (datosSesion.persona.documento || datosSesion.persona.id)
                    : datosSesion.persona);

            if (documento) {
                encontrado = lista.find(o =>
                    String(o.documento) === String(documento)
                );
            }
        }

        // Si la sesión contiene correo o usuario, buscamos la persona
        // correspondiente y después su operario por documento.
        if (!encontrado) {
            const correo =
                datosSesion.correo ||
                datosSesion.email ||
                datosSesion.usuario_email;

            const usuario =
                datosSesion.usuario ||
                datosSesion.username ||
                datosSesion.nombre_usuario;

            if (correo || usuario) {
                try {
                    const personasResponse = await fetch(`${API_URL}/personas`);
                    if (personasResponse.ok) {
                        const personasLista = await personasResponse.json();
                        if (Array.isArray(personasLista)) {
                            const persona = personasLista.find(p =>
                                (correo && String(p.correo || p.email || "").toLowerCase() === String(correo).toLowerCase()) ||
                                (usuario && String(p.usuario || p.username || "").toLowerCase() === String(usuario).toLowerCase())
                            );

                            if (persona) {
                                encontrado = lista.find(o =>
                                    String(o.documento) === String(persona.id)
                                );
                            }
                        }
                    }
                } catch (_) {}
            }
        }

        if (encontrado) {
            empleadoActual = {
                ...encontrado,
                ...datosSesion,
                id: encontrado.id
            };
        }

    } catch (error) {
        console.error("No fue posible obtener el empleado:", error);
        return null;
    }

    return empleadoActual;
}


// ============================================================
// PERFIL DEL EMPLEADO
// ============================================================

async function cargarPerfilEmpleado() {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado) {
        return null;
    }

    const nombre =
        `${empleado.nombres || ""} ${empleado.apellidos || ""}`
            .trim();

    const campos = {

        "perfil-nombre":
            nombre,

        "perfil-nombres":
            empleado.nombres,

        "perfil-apellidos":
            empleado.apellidos,

        "perfil-telefono":
            empleado.telefono,

        "perfil-documento":
            empleado.documento,

        "perfil-email":
            empleado.gmail || empleado.email || empleado.correo,

        "perfil-cargo":
            empleado.cargo || empleado.rol

    };


    Object.entries(campos).forEach(([idCampo, valor]) => {

        const elemento =
            document.getElementById(idCampo);

        if (!elemento) return;

        if (
            elemento.tagName === "INPUT" ||
            elemento.tagName === "TEXTAREA" ||
            elemento.tagName === "SELECT"
        ) {

            elemento.value = valor ?? "";

        } else {

            elemento.textContent = valor ?? "";

        }

    });


    const nombreHeader =
        document.getElementById("usuarioHeader");

    if (nombreHeader && nombre) {

        nombreHeader.textContent =
            `| ${nombre}`;

    }


    return empleado;
}


async function actualizarPerfilEmpleado(datos) {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado || !empleado.id) {

        throw new Error(
            "No se encontró el empleado"
        );

    }


    const datosActualizados = {

        ...empleado,
        ...datos

    };


    return await requestAPI(
        `/operario/${empleado.id}`,
        {
            method: "PUT",
            body: JSON.stringify(datosActualizados)
        }
    );

}


async function cambiarContrasenaEmpleado(
    contrasenaActual,
    nuevaContrasena
) {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado || !empleado.id) {

        throw new Error(
            "No se encontró el empleado"
        );

    }


    return await requestAPI(
        `/operario/${empleado.id}/password`,
        {

            method: "PUT",

            body: JSON.stringify({

                contrasena_actual:
                    contrasenaActual,

                nueva_contrasena:
                    nuevaContrasena

            })

        }
    );

}


// ============================================================
// ASISTENCIA
// ============================================================

let registrosAsistencia = [];


async function cargarAsistenciaEmpleado() {
    const empleado=await obtenerEmpleadoActual(); if(!empleado?.id)return[];
    try{const d=await requestAPI(`/tiempo?id_operario=${encodeURIComponent(empleado.id)}`);registrosAsistencia=Array.isArray(d)?d:(d?.registros||[]);renderizarAsistenciaEmpleado();return registrosAsistencia;}catch(e){console.error(e);registrosAsistencia=[];renderizarAsistenciaEmpleado();return[];}
}

function renderizarAsistenciaEmpleado() {

    const tbody =
        document.getElementById("historialAsistencia") ||
        document.getElementById("tabla-asistencia");

    if (!tbody) return;

    tbody.innerHTML = "";


    registrosAsistencia.forEach(registro => {

        const tr =
            document.createElement("tr");


        tr.innerHTML = `

            <td>
                ${escapeHTML(
                    registro.fecha ||
                    registro.fecha_asistencia ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    registro.entrada ||
                    registro.hora_entrada ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    registro.descanso ||
                    registro.hora_descanso ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    registro.regreso ||
                    registro.hora_regreso ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    registro.salida ||
                    registro.hora_salida ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    registro.horas ||
                    registro.horas_trabajadas ||
                    ""
                )}
            </td>

        `;

        tbody.appendChild(tr);

    });


    if (!registrosAsistencia.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    No hay registros de asistencia.
                </td>
            </tr>
        `;

    }

}


async function obtenerRegistroTiempoDeHoy(idOperario){const hoy=new Date().toISOString().slice(0,10);const d=await requestAPI(`/tiempo?id_operario=${encodeURIComponent(idOperario)}`);const l=Array.isArray(d)?d:(d?.registros||[]);return l.find(r=>String(r.fecha).slice(0,10)===hoy)||null;}
function generarIdColeccion(prefijo,lista){let m=0;(Array.isArray(lista)?lista:[]).forEach(x=>{const z=String(x.id||"").match(/(\d+)$/);if(z)m=Math.max(m,Number(z[1]));});return `${prefijo}-${String(m+1).padStart(3,"0")}`;}
async function guardarMovimientoTiempo(campo){const e=await obtenerEmpleadoActual();if(!e?.id)throw new Error("No se encontró el empleado.");const a=new Date(),fecha=a.toISOString().slice(0,10),hora=a.toTimeString().slice(0,8);let r=await obtenerRegistroTiempoDeHoy(e.id);if(!r){const all=await requestAPI("/tiempo");r={id:generarIdColeccion("T",Array.isArray(all)?all:[]),id_operario:e.id,empleado:e.id,fecha,hora_entrada:"",inicio_descanso:"",fin_descanso:"",hora_salida:"",estado:"En curso"};await requestAPI("/tiempo",{method:"POST",body:JSON.stringify(r)});}r[campo]=hora;if(campo==="hora_salida")r.estado="Completado";else if(r.hora_entrada)r.estado="En curso";return requestAPI(`/tiempo/${encodeURIComponent(r.id)}`,{method:"PUT",body:JSON.stringify(r)});}
async function registrarEntrada(){return guardarMovimientoTiempo("hora_entrada");}
async function iniciarDescanso(){return guardarMovimientoTiempo("inicio_descanso");}
async function finalizarDescanso(){return guardarMovimientoTiempo("fin_descanso");}
async function registrarSalida(){return guardarMovimientoTiempo("hora_salida");}

// ============================================================
// HORARIOS
// ============================================================

let horariosEmpleado = [];


async function cargarHorarioEmpleado() {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado || !empleado.id) {
        return [];
    }


    try {

        horariosEmpleado =
            await requestAPI(
                `/horarios/me?id_operario=${encodeURIComponent(empleado.id)}`
            );


        if (!Array.isArray(horariosEmpleado)) {

            horariosEmpleado =
                horariosEmpleado?.horarios || [];

        }


        renderizarHorarioEmpleado();

        return horariosEmpleado;

    } catch (error) {

        console.error(
            "Error cargando horario:",
            error
        );

        horariosEmpleado = [];

        renderizarHorarioEmpleado();

        return [];

    }

}


function renderizarHorarioEmpleado() {

    const contenedor =
        document.getElementById("horarioSemanal") ||
        document.getElementById("horarioEmpleado") ||
        document.getElementById(
            "horario-container"
        ) ||
        document.getElementById(
            "lista-horario"
        );


    if (!contenedor) return;


    contenedor.innerHTML = "";


    if (!horariosEmpleado.length) {

        contenedor.innerHTML =
            "<p>No hay horarios registrados.</p>";

        return;

    }


    horariosEmpleado.forEach(horario => {

        const elemento =
            document.createElement("div");

        elemento.className =
            "horario-item";


        elemento.innerHTML = `

            <strong>
                ${escapeHTML(
                    horario.dia ||
                    horario.dia_semana ||
                    ""
                )}
            </strong>

            <span>
                ${escapeHTML(
                    horario.hora_inicio ||
                    horario.entrada ||
                    ""
                )}
                -
                ${escapeHTML(
                    horario.hora_fin ||
                    horario.salida ||
                    ""
                )}
            </span>

            ${
                horario.turno
                    ? `<small>${escapeHTML(horario.turno)}</small>`
                    : ""
            }

        `;


        contenedor.appendChild(elemento);

    });

}


async function crearSolicitudHorario(solicitud) {

    const empleado =
        await obtenerEmpleadoActual();


    return await requestAPI(
        "/solicitudes",
        {

            method: "POST",

            body: JSON.stringify({

                ...solicitud,

                id_operario:
                    empleado?.id

            })

        }
    );

}


async function cargarSolicitudesHorario() {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado || !empleado.id) {
        return [];
    }


    try {

        const solicitudes =
            await requestAPI(
                `/solicitudes?id_operario=${encodeURIComponent(empleado.id)}`
            );


        const lista =
            Array.isArray(solicitudes)
                ? solicitudes
                : solicitudes?.solicitudes || [];


        renderizarSolicitudesHorario(lista);

        return lista;

    } catch (error) {

        console.error(
            "Error cargando solicitudes:",
            error
        );

        return [];

    }

}


function renderizarSolicitudesHorario(lista) {

    const tbody =
        document.getElementById("listaMisSolicitudesHorario") ||
        document.getElementById("tabla-solicitudes");

    if (!tbody) return;

    tbody.innerHTML = "";


    lista.forEach(solicitud => {

        const tr =
            document.createElement("tr");


        tr.innerHTML = `

            <td>
                ${escapeHTML(
                    solicitud.tipo ||
                    solicitud.tipo_solicitud ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    solicitud.fecha ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    solicitud.motivo ||
                    solicitud.descripcion ||
                    ""
                )}
            </td>

            <td>
                ${escapeHTML(
                    solicitud.estado ||
                    "Pendiente"
                )}
            </td>

        `;


        tbody.appendChild(tr);

    });


    if (!lista.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="4">
                    No tienes solicitudes registradas.
                </td>
            </tr>
        `;

    }

}


// ============================================================
// TAREAS
// ============================================================

let tareasEmpleado = [];


async function cargarTareasEmpleado() {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado || !empleado.id) {
        return [];
    }


    try {

        tareasEmpleado =
            await requestAPI(
                `/tareas/me?id_operario=${encodeURIComponent(empleado.id)}`
            );


        if (!Array.isArray(tareasEmpleado)) {

            tareasEmpleado =
                tareasEmpleado?.tareas || [];

        }


        renderizarTareasEmpleado();

        return tareasEmpleado;

    } catch (error) {

        console.error(
            "Error cargando tareas:",
            error
        );

        tareasEmpleado = [];

        renderizarTareasEmpleado();

        return [];

    }

}


function normalizarEstadoTarea(estado) {

    if (!estado) {
        return "pendiente";
    }


    const texto =
        String(estado)
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");


    if (
        texto.includes("proceso")
    ) {
        return "en proceso";
    }


    if (
        texto.includes("espera")
    ) {
        return "en espera";
    }


    if (
        texto.includes("final") ||
        texto.includes("complet") ||
        texto.includes("termin")
    ) {
        return "finalizada";
    }


    return "pendiente";
}


function crearTarjetaTarea(tarea) {

    const tarjeta =
        document.createElement("div");


    tarjeta.className =
        "tarea";


    const titulo =
        tarea.titulo ||
        tarea.nombre ||
        tarea.nombre_tarea ||
        "Tarea";


    const descripcion =
        tarea.descripcion ||
        tarea.detalle ||
        "";


    tarjeta.innerHTML = `

        <h3>
            ${escapeHTML(titulo)}
        </h3>

        ${
            descripcion
                ? `<p>${escapeHTML(descripcion)}</p>`
                : ""
        }

        ${
            tarea.fecha
                ? `
                    <small>
                        <i class="fa-regular fa-calendar"></i>
                        ${escapeHTML(tarea.fecha)}
                    </small>
                `
                : ""
        }

        ${
            tarea.prioridad
                ? `
                    <small>
                        Prioridad:
                        ${escapeHTML(tarea.prioridad)}
                    </small>
                `
                : ""
        }

    `;


    return tarjeta;
}


function renderizarTareasEmpleado() {

    const columnas = {

        pendiente:
            document.getElementById(
                "colPendiente"
            ),

        "en proceso":
            document.getElementById(
                "colEnProceso"
            ),

        "en espera":
            document.getElementById(
                "colEnEspera"
            ),

        finalizada:
            document.getElementById(
                "colFinalizada"
            )

    };


    Object.values(columnas).forEach(columna => {

        if (columna) {
            columna.innerHTML = "";
        }

    });


    tareasEmpleado.forEach(tarea => {

        const estado =
            normalizarEstadoTarea(
                tarea.estado ||
                tarea.estatus ||
                tarea.status
            );


        const columna =
            columnas[estado] ||
            columnas.pendiente;


        if (columna) {

            columna.appendChild(
                crearTarjetaTarea(tarea)
            );

        }

    });


    Object.entries(columnas).forEach(
        ([estado, columna]) => {

            if (
                columna &&
                !columna.children.length
            ) {

                const mensajes = {

                    pendiente:
                        "No hay tareas pendientes.",

                    "en proceso":
                        "No hay tareas en proceso.",

                    "en espera":
                        "No hay tareas en espera.",

                    finalizada:
                        "No hay tareas finalizadas."

                };


                columna.innerHTML =
                    `<p>${mensajes[estado]}</p>`;

            }

        }
    );

}


async function actualizarTarea(id, datos) {

    return await requestAPI(
        `/tareas/${id}`,
        {

            method: "PUT",

            body: JSON.stringify(datos)

        }
    );

}


// ============================================================
// PRODUCCIÓN DEL EMPLEADO
// ============================================================

async function cargarProduccionEmpleado() {

    const empleado =
        await obtenerEmpleadoActual();

    if (!empleado || !empleado.id) {
        return [];
    }


    /*
        Utilizamos la producción existente del proyecto
        y filtramos por el operario.
    */

    try {

        const lista =
            await requestAPI("/produccion");


        const filtrada =
            lista.filter(
                item =>
                    String(item.id_operario) ===
                    String(empleado.id)
            );


        produccion = filtrada;


        if (
            typeof renderizarProduccionEmpleado ===
            "function"
        ) {

            renderizarProduccionEmpleado(
                filtrada
            );

        }


        return filtrada;

    } catch (error) {

        console.error(
            "Error cargando producción del empleado:",
            error
        );

        return [];

    }

}


function obtenerProduccionDelDia(lista) {

    const hoy =
        new Date()
            .toISOString()
            .split("T")[0];


    return lista.filter(item => {

        const fecha =
            String(
                item.fecha_inicio ||
                item.fecha ||
                ""
            ).split("T")[0];


        return fecha === hoy;

    });

}


function obtenerProduccionDeLaSemana(lista) {

    const ahora =
        new Date();


    const dia =
        ahora.getDay();


    const diferencia =
        dia === 0 ? 6 : dia - 1;


    const inicio =
        new Date(ahora);


    inicio.setDate(
        ahora.getDate() - diferencia
    );


    inicio.setHours(
        0, 0, 0, 0
    );


    return lista.filter(item => {

        const fecha =
            new Date(
                item.fecha_inicio ||
                item.fecha
            );


        return (
            !Number.isNaN(fecha.getTime()) &&
            fecha >= inicio
        );

    });

}


function obtenerProduccionDelMes(lista) {

    const ahora =
        new Date();


    const mes =
        ahora.getMonth();


    const año =
        ahora.getFullYear();


    return lista.filter(item => {

        const fecha =
            new Date(
                item.fecha_inicio ||
                item.fecha
            );


        return (
            !Number.isNaN(fecha.getTime()) &&
            fecha.getMonth() === mes &&
            fecha.getFullYear() === año
        );

    });

}


// ============================================================
// DASHBOARD DEL EMPLEADO
// ============================================================

async function cargarDashboardEmpleado() {

    const empleado =
        await obtenerEmpleadoActual();


    if (!empleado) {
        return;
    }


    await Promise.allSettled([

        cargarAsistenciaEmpleado(),

        cargarTareasEmpleado(),

        cargarProduccionEmpleado(),

        cargarHorarioEmpleado()

    ]);


    actualizarEstadisticasDashboard();

}


function actualizarEstadisticasDashboard() {

    const produccionDia =
        obtenerProduccionDelDia(
            produccion
        );


    const produccionSemana =
        obtenerProduccionDeLaSemana(
            produccion
        );


    const tareasPendientes =
        tareasEmpleado.filter(
            tarea =>
                normalizarEstadoTarea(
                    tarea.estado
                ) === "pendiente"
        );


    const cantidadProduccion =
        produccionDia.reduce(
            (total, item) =>
                total +
                Number(
                    item.cantidad_realizada || 0
                ),
            0
        );


    const elementos = {

        "horas-trabajadas":
            registrosAsistencia,

        "produccion-hoy":
            cantidadProduccion,

        "tareas-pendientes":
            tareasPendientes.length,

        "produccion-semana":
            produccionSemana.reduce(
                (total, item) =>
                    total +
                    Number(
                        item.cantidad_realizada || 0
                    ),
                0
            )

    };


    Object.entries(elementos).forEach(
        ([id, valor]) => {

            const elemento =
                document.getElementById(id);

            if (!elemento) return;


            if (Array.isArray(valor)) {

                elemento.textContent =
                    valor.length
                        ? "Registrado"
                        : "0";

            } else {

                elemento.textContent =
                    valor;

            }

        }
    );

}


// ============================================================
// CIERRE DE SESIÓN
// ============================================================

function cerrarSesion() {

    localStorage.removeItem("usuario");
    localStorage.removeItem("empleado");
    localStorage.removeItem("operario");

    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("empleado");
    sessionStorage.removeItem("operario");


    const esEmpleado = window.location.pathname.includes("/empleado/");

    window.location.href = esEmpleado
        ? "../admin/index.html"
        : "index.html";
}



// ============================================================
// INICIALIZACIÓN FINAL DE PÁGINAS DE EMPLEADO
// ============================================================

async function obtenerPersonaDelEmpleado(empleado) {
    if (!empleado) return null;

    try {
        const lista = await requestAPI("/personas");
        if (!Array.isArray(lista)) return null;

        const documento = empleado.documento;
        const correo = empleado.correo || empleado.gmail || empleado.email;

        return lista.find(persona =>
            (documento && String(persona.id) === String(documento)) ||
            (documento && String(persona.documento) === String(documento)) ||
            (correo && String(persona.correo || persona.gmail || persona.email || "").toLowerCase() === String(correo).toLowerCase())
        ) || null;
    } catch (error) {
        console.warn("No se pudo cargar la persona:", error);
        return null;
    }
}

async function cargarPerfilEmpleadoCompleto() {
    const empleado = await obtenerEmpleadoActual();
    if (!empleado) return null;

    const persona = await obtenerPersonaDelEmpleado(empleado);

    empleadoActual = {
        ...empleado,
        ...(persona || {}),
        correo: persona?.correo || persona?.gmail || empleado.correo || empleado.gmail || empleado.email || "",
        gmail: persona?.gmail || persona?.correo || empleado.gmail || empleado.correo || empleado.email || ""
    };

    const nombre = `${empleadoActual.nombres || ""} ${empleadoActual.apellidos || ""}`.trim();
    const correo = empleadoActual.correo || empleadoActual.gmail || "";
    const cargo = empleadoActual.cargo || empleadoActual.rol || "";

    const campos = {
        perfilNombre: nombre,
        "perfil-nombre": nombre,
        perfilCorreo: correo,
        "perfil-email": correo,
        perfilTelefono: empleadoActual.telefono,
        "perfil-telefono": empleadoActual.telefono,
        perfilCargo: cargo,
        "perfil-cargo": cargo,
        perfilDocumento: empleadoActual.documento,
        "perfil-documento": empleadoActual.documento
    };

    Object.entries(campos).forEach(([id, valor]) => {
        const elemento = document.getElementById(id);
        if (!elemento) return;

        if (["INPUT", "TEXTAREA", "SELECT"].includes(elemento.tagName)) {
            elemento.value = valor ?? "";
        } else {
            elemento.textContent = valor ?? "";
        }
    });

    const fotoNombre = document.getElementById("perfilNombreFoto");
    if (fotoNombre) fotoNombre.textContent = nombre;

    const fotoCargo = document.getElementById("perfilCargoFoto");
    if (fotoCargo) fotoCargo.textContent = cargo;

    return empleadoActual;
}

async function cargarHorariosEmpleadoFinal() {
    const empleado = await obtenerEmpleadoActual();
    if (!empleado?.id) return [];

    try {
        const datos = await requestAPI(`/horarios?id_operario=${encodeURIComponent(empleado.id)}`);
        horariosEmpleado = Array.isArray(datos) ? datos : (datos?.horarios || []);
        renderizarHorarioEmpleado();
        return horariosEmpleado;
    } catch (error) {
        console.error("Error cargando horarios:", error);
        horariosEmpleado = [];
        renderizarHorarioEmpleado();
        return [];
    }
}

async function cargarSolicitudesEmpleadoFinal(){const e=await obtenerEmpleadoActual();if(!e?.id)return[];try{const d=await requestAPI(`/dias_libres?id_operario=${encodeURIComponent(e.id)}`);const l=Array.isArray(d)?d:(d?.dias_libres||[]);renderizarSolicitudesHorario(l);return l;}catch(x){console.error(x);renderizarSolicitudesHorario([]);return[];}}
async function enviarSolicitudEmpleadoFinal(s){const e=await obtenerEmpleadoActual();if(!e?.id)throw new Error("No se encontró el empleado.");const all=await requestAPI("/dias_libres");const data={id:generarIdColeccion("DL",Array.isArray(all)?all:[]),id_operario:e.id,tipo:s.tipo,fecha:s.fecha,motivo:s.motivo,estado:"Pendiente"};return requestAPI("/dias_libres",{method:"POST",body:JSON.stringify(data)});}

async function cargarProduccionEmpleadoFinal() {
    const empleado = await obtenerEmpleadoActual();
    if (!empleado?.id) return [];

    try {
        const lista = await requestAPI("/produccion");
        const filtrada = (Array.isArray(lista) ? lista : []).filter(item =>
            String(item.id_operario) === String(empleado.id)
        );

        produccion = filtrada;

        const tbody =
            document.getElementById("historialProduccion") ||
            document.getElementById("tablaProduccion") ||
            document.getElementById("tabla-produccion");

        if (tbody) {
            tbody.innerHTML = "";

            if (!filtrada.length) {
                tbody.innerHTML = `<tr><td colspan="10">No hay producción registrada.</td></tr>`;
            } else {
                filtrada.forEach(item => {
                    const operacion = operaciones.find(
                        o => String(o.id) === String(item.id_operacion)
                    );

                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${escapeHTML(item.id)}</td>
                        <td>${escapeHTML(operacion?.nombre_operacion || item.id_operacion || "")}</td>
                        <td>${escapeHTML(item.id_lote)}</td>
                        <td>${escapeHTML(item.cantidad_realizada)}</td>
                        <td>${escapeHTML(item.cantidad_rechazada)}</td>
                        <td>${escapeHTML(item.fecha_inicio)}</td>
                        <td>${escapeHTML(item.fecha_fin || "")}</td>
                        <td>${escapeHTML(item.estado)}</td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }

        return filtrada;
    } catch (error) {
        console.error("Error cargando producción del empleado:", error);
        return [];
    }
}

async function inicializarPaginaEmpleado() {
    const ruta = window.location.pathname.toLowerCase();

    if (!ruta.includes("/empleado/")) return;

    if (ruta.includes("/produccion")) {
        // Mi Producción solamente carga producción; NO carga tareas.
        await cargarOperaciones();
        await cargarProduccionEmpleadoFinal();
        return;
    }

    if (ruta.includes("/asistencia")) {
        await cargarAsistenciaEmpleado();

        [
            ["botonEntrada", registrarEntrada],
            ["botonDescansoInicio", iniciarDescanso],
            ["botonDescansoFin", finalizarDescanso],
            ["botonSalida", registrarSalida]
        ].forEach(([id, accion]) => {
            const boton = document.getElementById(id);
            if (!boton || boton.dataset.mainInicializado) return;

            boton.addEventListener("click", async () => {
                try {
                    await accion();
                    mostrarToast("Registro guardado correctamente.");
                    await cargarAsistenciaEmpleado();
                } catch (error) {
                    console.error(error);
                    alert(error.message || "No se pudo guardar el registro.");
                }
            });

            boton.dataset.mainInicializado = "1";
        });

        return;
    }

    if (ruta.includes("/horario")) {
        await cargarHorariosEmpleadoFinal();
        await cargarSolicitudesEmpleadoFinal();

        const form = document.getElementById("formPermiso");

        if (form && !form.dataset.mainInicializado) {
            form.addEventListener("submit", async evento => {
                evento.preventDefault();

                const solicitud = {
                    tipo: document.getElementById("tipoSolicitud")?.value || "",
                    fecha: document.getElementById("fechaSolicitud")?.value || "",
                    motivo: document.getElementById("motivoSolicitud")?.value || ""
                };

                if (!solicitud.tipo || !solicitud.fecha || !solicitud.motivo) {
                    alert("Completa todos los campos de la solicitud.");
                    return;
                }

                try {
                    await enviarSolicitudEmpleadoFinal(solicitud);
                    mostrarToast("Solicitud enviada correctamente.");
                    form.reset();
                    await cargarSolicitudesEmpleadoFinal();
                } catch (error) {
                    console.error(error);
                    alert(error.message || "No se pudo enviar la solicitud.");
                }
            });

            form.dataset.mainInicializado = "1";
        }

        return;
    }

    if (ruta.includes("/perfil")) {
        await cargarPerfilEmpleadoCompleto();
    }
}


// ============================================================
// CONEXIÓN DIRECTA DE TODAS LAS COLECCIONES
// ============================================================
let horariosAdmin=[], tiemposAdmin=[], diasLibresAdmin=[];
async function cargarHorarios(){try{const d=await requestAPI("/horarios");horariosAdmin=Array.isArray(d)?d:(d?.horarios||[]);renderizarHorarios(horariosAdmin);return horariosAdmin;}catch(e){console.error(e);renderizarHorarios([]);return[];}}
function renderizarHorarios(l=horariosAdmin){const t=document.getElementById("listaHorarios");if(!t)return;t.innerHTML="";if(!l.length){t.innerHTML='<tr><td colspan="7">No hay horarios registrados.</td></tr>';return;}l.forEach(h=>{const r=document.createElement("tr");r.innerHTML=`<td>${escapeHTML(h.id)}</td><td>${escapeHTML(h.id_operario||h.empleado_id)}</td><td>${escapeHTML(h.dia)}</td><td>${h.es_libre?"Sí":"No"}</td><td>${escapeHTML(h.hora_inicio||"")}</td><td>${escapeHTML(h.hora_fin||"")}</td><td><button type="button" onclick="editarHorario('${escapeHTML(h.id)}')">Editar</button> <button type="button" onclick="eliminarHorario('${escapeHTML(h.id)}')">Eliminar</button></td>`;t.appendChild(r);});}
function editarHorario(id){const h=horariosAdmin.find(x=>String(x.id)===String(id));if(!h)return;const m={horarioId:h.id,horarioEmpleado:h.id_operario||h.empleado_id,horarioDia:h.dia,horarioInicio:h.hora_inicio||"",horarioFin:h.hora_fin||""};Object.entries(m).forEach(([k,v])=>{const x=document.getElementById(k);if(x)x.value=v??"";});const l=document.getElementById("horarioEsLibre");if(l)l.checked=!!h.es_libre;}
async function guardarHorario(){const id=document.getElementById("horarioId")?.value.trim(),emp=document.getElementById("horarioEmpleado")?.value,dia=document.getElementById("horarioDia")?.value,lib=!!document.getElementById("horarioEsLibre")?.checked,ini=document.getElementById("horarioInicio")?.value||"",fin=document.getElementById("horarioFin")?.value||"";if(!emp||!dia)throw new Error("Selecciona el empleado y el día.");const d={id_operario:emp,empleado_id:emp,dia,es_libre:lib,hora_inicio:lib?"":ini,hora_fin:lib?"":fin};if(id)await requestAPI(`/horarios/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify({id,...d})});else{const l=await requestAPI("/horarios");d.id=generarIdColeccion("H",l);await requestAPI("/horarios",{method:"POST",body:JSON.stringify(d)});}await cargarHorarios();document.getElementById("formHorario")?.reset();if(document.getElementById("horarioId"))document.getElementById("horarioId").value="";}
async function eliminarHorario(id){if(!confirm("¿Deseas eliminar este horario?"))return;await requestAPI(`/horarios/${encodeURIComponent(id)}`,{method:"DELETE"});await cargarHorarios();}
async function cargarTiempos(){try{const d=await requestAPI("/tiempo");tiemposAdmin=Array.isArray(d)?d:(d?.registros||[]);renderizarTiempos(tiemposAdmin);return tiemposAdmin;}catch(e){console.error(e);renderizarTiempos([]);return[];}}
function renderizarTiempos(l=tiemposAdmin){const t=document.getElementById("listaTiempos");if(!t)return;t.innerHTML="";if(!l.length){t.innerHTML='<tr><td colspan="6">No hay registros de tiempo.</td></tr>';return;}l.forEach(x=>{const r=document.createElement("tr");r.innerHTML=`<td>${escapeHTML(x.id)}</td><td>${escapeHTML(x.empleado||x.id_operario)}</td><td>${escapeHTML(x.fecha)}</td><td>${escapeHTML(x.hora_entrada||"")}</td><td>${escapeHTML(x.hora_salida||"")}</td><td>${escapeHTML(x.estado||"")}</td>`;t.appendChild(r);});}
function editarTiempo(id){const x=tiemposAdmin.find(a=>String(a.id)===String(id));if(!x)return;const m={tiempoId:x.id,tiempoEmpleado:x.empleado||x.id_operario,tiempoFecha:x.fecha,tiempoEntrada:x.hora_entrada||"",tiempoSalida:x.hora_salida||"",tiempoEstado:x.estado||""};Object.entries(m).forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v??"";});}
async function guardarTiempo(){const id=document.getElementById("tiempoId")?.value.trim(),emp=document.getElementById("tiempoEmpleado")?.value,fecha=document.getElementById("tiempoFecha")?.value,ent=document.getElementById("tiempoEntrada")?.value||"",sal=document.getElementById("tiempoSalida")?.value||"",est=document.getElementById("tiempoEstado")?.value||"En curso";if(!emp||!fecha)throw new Error("Selecciona el empleado y la fecha.");const d={id_operario:emp,empleado:emp,fecha,hora_entrada:ent,inicio_descanso:"",fin_descanso:"",hora_salida:sal,estado:est};if(id)await requestAPI(`/tiempo/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify({id,...d})});else{const l=await requestAPI("/tiempo");d.id=generarIdColeccion("T",l);await requestAPI("/tiempo",{method:"POST",body:JSON.stringify(d)});}await cargarTiempos();document.getElementById("formTiempo")?.reset();if(document.getElementById("tiempoId"))document.getElementById("tiempoId").value="";}
async function eliminarTiempo(id){if(!confirm("¿Deseas eliminar este registro?"))return;await requestAPI(`/tiempo/${encodeURIComponent(id)}`,{method:"DELETE"});await cargarTiempos();}
async function cargarSolicitudes(){try{const d=await requestAPI("/dias_libres");diasLibresAdmin=Array.isArray(d)?d:(d?.dias_libres||[]);renderizarSolicitudes(diasLibresAdmin);return diasLibresAdmin;}catch(e){console.error(e);renderizarSolicitudes([]);return[];}}
async function cargarDiasLibres(){return cargarSolicitudes();}async function cargarPermisos(){return cargarSolicitudes();}
function renderizarSolicitudes(l=diasLibresAdmin){const t=document.getElementById("listaSolicitudes");if(!t)return;t.innerHTML="";const c={Pendiente:0,Aprobada:0,Rechazada:0};l.forEach(x=>{const k=x.estado||"Pendiente";if(k in c)c[k]++;const r=document.createElement("tr");r.innerHTML=`<td>${escapeHTML(x.id_operario)}</td><td>${escapeHTML(x.tipo||x.tipo_solicitud||"")}</td><td>${escapeHTML(x.fecha||"")}</td><td>${escapeHTML(x.motivo||x.descripcion||"")}</td><td>${escapeHTML(k)}</td>`;t.appendChild(r);});if(!l.length)t.innerHTML='<tr><td colspan="5">No hay solicitudes registradas.</td></tr>';for(const [id,v] of [["resumenPendientes",c.Pendiente],["resumenAprobadas",c.Aprobada],["resumenRechazadas",c.Rechazada]]){const e=document.getElementById(id);if(e)e.textContent=v;}}
async function cargarSelectEmpleados(ids){let l=operarios;if(!l.length){const d=await requestAPI("/operario");l=Array.isArray(d)?d:[];operarios=l;}ids.forEach(id=>{const s=document.getElementById(id);if(!s)return;const old=s.value;s.innerHTML='<option value="">Selecciona un empleado</option>';l.filter(o=>String(o.estado||"Activo").toLowerCase()!=="inactivo").forEach(o=>{const q=document.createElement("option");q.value=o.id;q.textContent=`${o.nombres||""} ${o.apellidos||""} (${o.id})`;s.appendChild(q);});if(old)s.value=old;});}
async function cargarSelectProduccion(){await cargarSelectEmpleados(["produccionEmpleado"]);const a=document.getElementById("id_lote");if(a){const d=lotes.length?lotes:await requestAPI("/lote_produccion");lotes=Array.isArray(d)?d:[];a.innerHTML='<option value="">Selecciona un lote</option>';lotes.forEach(x=>{const o=document.createElement("option");o.value=x.id;o.textContent=`Lote ${x.id} - ${x.estado_lote||""}`;a.appendChild(o);});}const b=document.getElementById("id_operacion");if(b){const d=operaciones.length?operaciones:await requestAPI("/operacion");operaciones=Array.isArray(d)?d:[];b.innerHTML='<option value="">Selecciona una operación</option>';operaciones.forEach(x=>{const o=document.createElement("option");o.value=x.id;o.textContent=`${x.nombre_operacion} - $${x.precio}`;b.appendChild(o);});}}
function actualizarPagoCalculado(){const salida=document.getElementById("pago_calculado");if(salida)salida.readOnly=true;const op=document.getElementById("id_operacion")?.value,c=Number(document.getElementById("cantidad_realizada")?.value||0);if(!salida)return;const x=operaciones.find(a=>String(a.id)===String(op));salida.value=x?Number(x.precio||0)*c:0;}
async function guardarProduccionFormulario(){const id=document.getElementById("produccionId")?.value||"",emp=document.getElementById("produccionEmpleado")?.value,op=document.getElementById("id_operacion")?.value,lote=document.getElementById("id_lote")?.value,c=Number(document.getElementById("cantidad_realizada")?.value||0),rech=Number(document.getElementById("cantidad_rechazada")?.value||0),fi=document.getElementById("fecha_inicio")?.value||"",ff=document.getElementById("fecha_fin")?.value||"",est=document.getElementById("estado")?.value||"";if(!emp||!op||!lote)throw new Error("Selecciona empleado, operación y lote.");const x=operaciones.find(a=>String(a.id)===String(op));const d={id_operario:emp,id_operacion:op,id_lote:lote,cantidad_realizada:c,cantidad_rechazada:rech,fecha_inicio:fi,fecha_fin:ff,estado:est,pago_calculated:Number(x?.precio||0)*c};if(id)await requestAPI(`/produccion/${encodeURIComponent(id)}`,{method:"PUT",body:JSON.stringify({id,...d})});else{const l=await requestAPI("/produccion");d.id=generarIdColeccion("P",l);await requestAPI("/produccion",{method:"POST",body:JSON.stringify(d)});}await cargarProduccion();document.getElementById("formProduccion")?.reset();actualizarPagoCalculado();}
async function conectarColeccionesMain(){const p=location.pathname.toLowerCase();if(p.includes("/admin/horarios")){await cargarSelectEmpleados(["horarioEmpleado"]);await cargarHorarios();}if(p.includes("/admin/tiempo")){await cargarSelectEmpleados(["tiempoEmpleado"]);await cargarTiempos();}if(p.includes("/admin/produccion")){await cargarSelectProduccion();actualizarPagoCalculado();}if(p.includes("/admin/diaslibres")){await cargarSolicitudes();}const o=document.getElementById("id_operacion"),c=document.getElementById("cantidad_realizada");if(o)o.addEventListener("change",actualizarPagoCalculado);if(c)c.addEventListener("input",actualizarPagoCalculado);for(const [id,fn] of [["botonGuardarHorario",guardarHorario],["botonGuardarTiempo",guardarTiempo],["botonGuardarProduccion",guardarProduccionFormulario]]){const b=document.getElementById(id);if(b&&!b.dataset.mainInicializado){b.addEventListener("click",async e=>{e.preventDefault();try{await fn();mostrarToast("Guardado correctamente.");}catch(x){console.error(x);alert(x.message);}});b.dataset.mainInicializado="1";}}}


// Conectores de las colecciones de referencia restantes.
let reportesMaquinaria=[], roles=[], tiposDocumento=[];
async function cargarReportesMaquinaria(){reportesMaquinaria=await requestAPI("/reporte_maquinaria");return reportesMaquinaria;}
async function cargarRoles(){roles=await requestAPI("/rol");return roles;}
async function cargarTiposDocumento(){tiposDocumento=await requestAPI("/tipo_documento");return tiposDocumento;}
async function cargarColeccion(nombre){const datos=await requestAPI(`/${nombre}`);return Array.isArray(datos)?datos:[];}
document.addEventListener("DOMContentLoaded",()=>{const l=document.getElementById("logout");if(l&&!l.dataset.mainInicializado){l.addEventListener("click",cerrarSesion);l.dataset.mainInicializado="1";}inicializarPaginaEmpleado().catch(e=>console.error(e));conectarColeccionesMain().catch(e=>console.error(e));});
/* NOVARO'S - integracion final con JSON Server */
function fechaLocalISO(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function horaLocal(){const d=new Date();return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`}
function nombreOperario(o){return `${o?.nombres||''} ${o?.apellidos||''}`.trim()||o?.id||'Empleado'}

async function sincronizarOperariosConPersonas(){
 const ps=await requestAPI('/personas'), os=await requestAPI('/operario'); const lista=Array.isArray(os)?os:[];
 let max=lista.reduce((n,o)=>Math.max(n,Number(String(o.id||'').match(/(\d+)$/)?.[1]||0)),0);
 for(const p of (Array.isArray(ps)?ps:[]).filter(p=>Number(p.id_rol)===2&&String(p.estado||'Activo').toLowerCase()!=='inactivo')){
  if(lista.some(o=>String(o.documento)===String(p.id)))continue; max++;
  const o={id:`OP-${String(max).padStart(3,'0')}`,nombres:p.nombres||'',apellidos:p.apellidos||'',estado:p.estado||'Activo',telefono:p.telefono||'',fecha_ingreso:fechaLocalISO(),fecha_salida:null,documento:String(p.id)};
  await requestAPI('/operario',{method:'POST',body:JSON.stringify(o)});lista.push(o);
 }
 operarios=lista; return lista;
}
async function cargarSelectEmpleados(ids=[]){try{const l=await sincronizarOperariosConPersonas();ids.forEach(id=>{const s=document.getElementById(id);if(!s)return;const old=s.value;s.innerHTML='<option value="">Seleccione un empleado</option>';l.filter(o=>String(o.estado||'Activo').toLowerCase()!=='inactivo').forEach(o=>{const q=document.createElement('option');q.value=o.id;q.textContent=`${nombreOperario(o)} (${o.id})`;s.appendChild(q)});if(old)s.value=old});return l}catch(e){console.error(e);return[]}}

async function obtenerEmpleadoActual(){
 if(empleadoActual?.id?.startsWith?.('OP-'))return empleadoActual;
 const fuentes=['usuario','empleado','operario'].flatMap(k=>[localStorage.getItem(k),sessionStorage.getItem(k)]);let s=null;
 for(const f of fuentes){if(!f)continue;try{const x=JSON.parse(f);if(x&&typeof x==='object'){s=x;break}}catch{ s={id:f};break }} if(!s)return null;
 try{const [os,ps]=await Promise.all([requestAPI('/operario'),requestAPI('/personas')]);let o=null;
  const ids=[s.id_operario,s.operario_id,s.idOperario].filter(Boolean);o=os.find(x=>ids.some(id=>String(x.id)===String(id)))||os.find(x=>String(x.id)===String(s.id));
  const doc=s.documento||s.id_persona||s.persona_id||(s.id&&!String(s.id).startsWith('OP-')?s.id:null);if(!o&&doc)o=os.find(x=>String(x.documento)===String(doc));
  const mail=s.gmail||s.correo||s.email,usr=s.nombre_usuario||s.usuario||s.username;
  if(!o&&(mail||usr)){const p=ps.find(x=>(mail&&String(x.gmail||x.correo||'').toLowerCase()===String(mail).toLowerCase())||(usr&&String(x.nombre_usuario||'').toLowerCase()===String(usr).toLowerCase()));if(p)o=os.find(x=>String(x.documento)===String(p.id))}
  if(!o)return null;const p=ps.find(x=>String(x.id)===String(o.documento));empleadoActual={...o,...(p||{}),id:o.id,documento:o.documento,correo:p?.correo||p?.gmail||'',gmail:p?.gmail||p?.correo||''};return empleadoActual;
 }catch(e){console.error(e);return null}
}

function minutosHora(v){if(!v)return null;const p=String(v).split(':').map(Number);return p.length>=2&&!p.some(Number.isNaN)?p[0]*60+p[1]+(p[2]||0)/60:null}
function horasTrabajadas(r){const a=minutosHora(r.hora_entrada),b=minutosHora(r.hora_salida);if(a===null||b===null)return '-';let n=b-a;const c=minutosHora(r.inicio_descanso),d=minutosHora(r.fin_descanso);if(c!==null&&d!==null)n-=Math.max(0,d-c);return n<0?'-':`${Math.floor(n/60)}h ${String(Math.round(n%60)).padStart(2,'0')}m`}
async function cargarAsistenciaEmpleado(){const e=await obtenerEmpleadoActual(),t=document.getElementById('historialAsistencia');if(!e?.id)return[];try{const d=await requestAPI(`/tiempo?id_operario=${encodeURIComponent(e.id)}`),l=Array.isArray(d)?d:[];if(t){t.innerHTML=l.length?'':'<tr><td colspan="6">No hay registros de asistencia.</td></tr>';[...l].sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))).forEach(r=>{const tr=document.createElement('tr');tr.innerHTML=`<td>${escapeHTML(r.fecha)}</td><td>${escapeHTML(r.hora_entrada||'-')}</td><td>${escapeHTML(r.inicio_descanso||'-')}</td><td>${escapeHTML(r.fin_descanso||'-')}</td><td>${escapeHTML(r.hora_salida||'-')}</td><td>${horasTrabajadas(r)}</td>`;t.appendChild(tr)})}return l}catch(x){console.error(x);if(t)t.innerHTML='<tr><td colspan="6">No se pudo cargar la asistencia.</td></tr>';return[]}}
async function guardarMovimientoTiempo(campo){const e=await obtenerEmpleadoActual();if(!e?.id)throw Error('No se encontró el empleado autenticado.');const fecha=fechaLocalISO(),hora=horaLocal(),d=await requestAPI(`/tiempo?id_operario=${encodeURIComponent(e.id)}`),l=Array.isArray(d)?d:[];let r=l.find(x=>String(x.fecha).slice(0,10)===fecha);if(!r){const all=await requestAPI('/tiempo');r={id:generarIdColeccion('T',Array.isArray(all)?all:[]),id_operario:e.id,empleado:e.id,fecha,hora_entrada:'',inicio_descanso:'',fin_descanso:'',hora_salida:'',estado:'En curso'};await requestAPI('/tiempo',{method:'POST',body:JSON.stringify(r)})}r[campo]=hora;r.estado=campo==='hora_salida'?'Completado':'En curso';return requestAPI(`/tiempo/${encodeURIComponent(r.id)}`,{method:'PUT',body:JSON.stringify(r)})}
function registrarEntrada(){return guardarMovimientoTiempo('hora_entrada')}function iniciarDescanso(){return guardarMovimientoTiempo('inicio_descanso')}function finalizarDescanso(){return guardarMovimientoTiempo('fin_descanso')}function registrarSalida(){return guardarMovimientoTiempo('hora_salida')}

async function cargarHorariosEmpleadoFinal(){const e=await obtenerEmpleadoActual(),c=document.getElementById('horarioSemanal');if(!e?.id)return[];try{const d=await requestAPI(`/horarios?id_operario=${encodeURIComponent(e.id)}`);horariosEmpleado=Array.isArray(d)?d:[];const ids={lunes:'Lunes',martes:'Martes',miercoles:'Miércoles',jueves:'Jueves',viernes:'Viernes',sabado:'Sábado',domingo:'Domingo'};for(const [id,dia] of Object.entries(ids)){const el=document.getElementById('horario'+id.charAt(0).toUpperCase()+id.slice(1));const h=horariosEmpleado.find(x=>String(x.dia).toLowerCase()===dia.toLowerCase());if(el)el.textContent=h?(h.es_libre?'Día libre':`${h.hora_inicio||''} - ${h.hora_fin||''}`):'Sin horario registrado'}if(c&&!Object.keys(ids).some(id=>document.getElementById('horario'+id.charAt(0).toUpperCase()+id.slice(1))))renderizarHorarioEmpleado();return horariosEmpleado}catch(x){console.error(x);return[]}}
async function cargarSolicitudesEmpleadoFinal(){const e=await obtenerEmpleadoActual();if(!e?.id)return[];try{const d=await requestAPI(`/dias_libres?id_operario=${encodeURIComponent(e.id)}`),l=Array.isArray(d)?d:[];renderizarSolicitudesHorario(l);return l}catch(x){console.error(x);renderizarSolicitudesHorario([]);return[]}}
async function enviarSolicitudEmpleadoFinal(s){const e=await obtenerEmpleadoActual();if(!e?.id)throw Error('No se encontró el empleado.');const all=await requestAPI('/dias_libres');const d={id:generarIdColeccion('DL',Array.isArray(all)?all:[]),id_operario:e.id,tipo:s.tipo,fecha:s.fecha,motivo:s.motivo,estado:'Pendiente'};return requestAPI('/dias_libres',{method:'POST',body:JSON.stringify(d)})}

async function cargarTareasEmpleado(){const e=await obtenerEmpleadoActual();if(!e?.id)return[];try{const d=await requestAPI(`/tareas?id_operario=${encodeURIComponent(e.id)}`);tareasEmpleado=Array.isArray(d)?d:[];renderizarTareasEmpleado();return tareasEmpleado}catch(x){console.error(x);tareasEmpleado=[];renderizarTareasEmpleado();return[]}}
function crearTarjetaTarea(t){const c=document.createElement('article');c.className='tarea';const estado=normalizarEstadoTarea(t.estado);let b='';if(estado==='pendiente'||estado==='en espera')b='<button type="button" data-accion="iniciar">Iniciar</button>';if(estado==='en proceso')b='<button type="button" data-accion="finalizar">Finalizar</button>';c.innerHTML=`<h3>${escapeHTML(t.titulo||'Tarea')}</h3><p>${escapeHTML(t.descripcion||'')}</p><small>Asignada: ${escapeHTML(t.fecha_asignacion||'-')}</small><small>Límite: ${escapeHTML(t.fecha_limite||'-')}</small><strong>Estado: ${escapeHTML(t.estado||'Pendiente')}</strong><div>${b}</div>`;const btn=c.querySelector('button');if(btn)btn.onclick=()=>cambiarEstadoTarea(t.id,btn.dataset.accion);return c}
async function cambiarEstadoTarea(id,accion){const e=await obtenerEmpleadoActual();if(!e?.id)throw Error('No se encontró el empleado.');const t=await requestAPI(`/tareas/${encodeURIComponent(id)}`);if(!t||String(t.id_operario)!==String(e.id))throw Error('La tarea no pertenece al empleado.');const hoy=fechaLocalISO();if(accion==='iniciar'){t.estado='En proceso';t.fecha_inicio=hoy}else{t.estado='Finalizada';t.fecha_finalizacion=hoy;if(!t.id_produccion){const [ops,lots,all]=await Promise.all([requestAPI('/operacion'),requestAPI('/lote_produccion'),requestAPI('/produccion')]);const op=(Array.isArray(ops)?ops:[]).find(o=>String(o.id)===String(t.id_operacion))||[];const lote=(Array.isArray(lots)?lots:[]).find(l=>String(l.id)===String(t.id_lote))||(Array.isArray(lots)?lots[0]:null);const cantidad=Number(t.cantidad_realizada||t.cantidad_planificada||1),prod={id:generarIdColeccion('P',Array.isArray(all)?all:[]),fecha_inicio:hoy,fecha_fin:hoy,cantidad_realizada:cantidad,cantidad_rechazada:Number(t.cantidad_rechazada||0),estado:'Finalizado',pago_calculated:Number(op?.precio||0)*cantidad,id_lote:lote?.id||'',id_operario:e.id,id_operacion:op?.id||t.id_operacion||''};const p=await requestAPI('/produccion',{method:'POST',body:JSON.stringify(prod)});t.id_produccion=p?.id||prod.id}}await requestAPI(`/tareas/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(t)});await cargarTareasEmpleado();if(accion==='finalizar')alert('Tarea finalizada y cargada automáticamente en Mi Producción.')}

function fechaP(p){return String(p.fecha_inicio||p.fecha||'').slice(0,10)}function valorP(p){return Number(p.pago_calculated??0)||0}function semanaP(f){const d=new Date(`${f}T00:00:00`),h=new Date();h.setHours(0,0,0,0);const n=h.getDay()||7,i=new Date(h);i.setDate(h.getDate()-n+1);return d>=i&&d<=h}function mesP(f){const d=new Date(`${f}T00:00:00`),h=new Date();return d.getMonth()===h.getMonth()&&d.getFullYear()===h.getFullYear()}
async function cargarProduccionEmpleadoFinal(){const e=await obtenerEmpleadoActual();if(!e?.id)return[];try{const [d,o,l]=await Promise.all([requestAPI(`/produccion?id_operario=${encodeURIComponent(e.id)}`),requestAPI('/operacion'),requestAPI('/lote_produccion')]);produccion=Array.isArray(d)?d:[];operaciones=Array.isArray(o)?o:[];lotes=Array.isArray(l)?l:[];renderizarProduccionEmpleadoFinal(produccion);return produccion}catch(x){console.error(x);return[]}}
function renderizarProduccionEmpleadoFinal(l){const h=fechaLocalISO(),a=l.filter(p=>fechaP(p)===h).reduce((s,p)=>s+valorP(p),0),b=l.filter(p=>semanaP(fechaP(p))).reduce((s,p)=>s+valorP(p),0),c=l.filter(p=>mesP(fechaP(p))).reduce((s,p)=>s+valorP(p),0),f=l.filter(p=>String(p.estado||'').toLowerCase().includes('final')).length;document.getElementById('statHoy')&&(document.getElementById('statHoy').textContent=formatoDinero(a));document.getElementById('statSemana')&&(document.getElementById('statSemana').textContent=formatoDinero(b));document.getElementById('statMes')&&(document.getElementById('statMes').textContent=formatoDinero(c));document.getElementById('statActividades')&&(document.getElementById('statActividades').textContent=f);const t=document.getElementById('historialProduccion');if(t){t.innerHTML=l.length?'':'<tr><td colspan="8">No tienes producción registrada.</td></tr>';[...l].sort((x,y)=>fechaP(y).localeCompare(fechaP(x))).forEach(p=>{const o=operaciones.find(x=>String(x.id)===String(p.id_operacion)),r=document.createElement('tr');r.innerHTML=`<td>${escapeHTML(p.id)}</td><td>${escapeHTML(fechaP(p))}</td><td>${escapeHTML(o?.nombre_operacion||p.id_operacion)}</td><td>${escapeHTML(p.id_lote)}</td><td>${escapeHTML(p.cantidad_realizada)}</td><td>${escapeHTML(valorP(p))}</td><td>${escapeHTML(p.estado||'')}</td><td><button type="button" data-edit="${escapeHTML(p.id)}">Editar</button></td>`;t.appendChild(r)});t.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editarProduccionEmpleado(b.dataset.edit))}actualizarGraficaEmpleado(l)}
function cargarOpcionesProduccionEmpleado(){const o=document.getElementById('empleadoOperacion'),l=document.getElementById('empleadoLote');if(o){o.innerHTML='<option value="">Seleccione una operación</option>';operaciones.forEach(x=>{const q=document.createElement('option');q.value=x.id;q.textContent=`${x.nombre_operacion} - $${x.precio}`;o.appendChild(q)})}if(l){l.innerHTML='<option value="">Seleccione un lote</option>';lotes.forEach(x=>{const q=document.createElement('option');q.value=x.id;q.textContent=`Lote ${x.id} - ${x.estado_lote||''}`;l.appendChild(q)})}}
function editarProduccionEmpleado(id){const p=produccion.find(x=>String(x.id)===String(id));if(!p)return;[['empleadoProduccionId',p.id],['empleadoOperacion',p.id_operacion],['empleadoLote',p.id_lote],['empleadoCantidad',p.cantidad_realizada],['empleadoRechazada',p.cantidad_rechazada],['empleadoFechaInicio',p.fecha_inicio],['empleadoFechaFin',p.fecha_fin],['empleadoEstado',p.estado||'En proceso']].forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v??''});document.getElementById('empleadoProduccionForm')?.scrollIntoView({behavior:'smooth'})}
async function guardarProduccionEmpleado(){const e=await obtenerEmpleadoActual();if(!e?.id)throw Error('No se encontró el empleado.');const id=document.getElementById('empleadoProduccionId')?.value.trim(),op=document.getElementById('empleadoOperacion')?.value,lot=document.getElementById('empleadoLote')?.value,c=Number(document.getElementById('empleadoCantidad')?.value||0),r=Number(document.getElementById('empleadoRechazada')?.value||0),fi=document.getElementById('empleadoFechaInicio')?.value||fechaLocalISO(),ff=document.getElementById('empleadoFechaFin')?.value||'',st=document.getElementById('empleadoEstado')?.value||'En proceso';if(!op||!lot)throw Error('Completa operación y lote.');const x=operaciones.find(a=>String(a.id)===String(op)),d={id_operario:e.id,id_operacion:op,id_lote:lot,cantidad_realizada:c,cantidad_rechazada:r,fecha_inicio:fi,fecha_fin:ff,estado:st,pago_calculated:Number(x?.precio||0)*c};if(id)await requestAPI(`/produccion/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({id,...d})});else{const all=await requestAPI('/produccion');d.id=generarIdColeccion('P',Array.isArray(all)?all:[]);await requestAPI('/produccion',{method:'POST',body:JSON.stringify(d)})}document.getElementById('empleadoProduccionForm')?.reset();if(document.getElementById('empleadoProduccionId'))document.getElementById('empleadoProduccionId').value='';await cargarProduccionEmpleadoFinal()}
function actualizarGraficaEmpleado(l){const c=document.getElementById('graficaProduccion');if(!c||typeof Chart==='undefined')return;if(window.graficaEmpleado)window.graficaEmpleado.destroy();const labels=[],data=[],h=new Date();h.setHours(0,0,0,0);for(let i=6;i>=0;i--){const d=new Date(h);d.setDate(h.getDate()-i);const f=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;labels.push(d.toLocaleDateString('es-CO',{weekday:'short',day:'2-digit'}));data.push(l.filter(p=>fechaP(p)===f).reduce((s,p)=>s+valorP(p),0))}window.graficaEmpleado=new Chart(c,{type:'bar',data:{labels,datasets:[{label:'Producción',data}]},options:{responsive:true,scales:{y:{beginAtZero:true}}}})}

async function cargarHorarios(){try{const d=await requestAPI('/horarios');horariosAdmin=Array.isArray(d)?d:[];renderizarHorarios(horariosAdmin);return horariosAdmin}catch(e){console.error(e);return[]}}
function renderizarHorarios(l=horariosAdmin){const t=document.getElementById('listaHorarios');if(!t)return;t.innerHTML=l.length?'':'<tr><td colspan="7">No hay horarios registrados.</td></tr>';l.forEach(h=>{const r=document.createElement('tr');r.innerHTML=`<td>${escapeHTML(h.id)}</td><td>${escapeHTML(h.id_operario)}</td><td>${escapeHTML(h.dia)}</td><td>${h.es_libre?'Sí':'No'}</td><td>${escapeHTML(h.hora_inicio||'')}</td><td>${escapeHTML(h.hora_fin||'')}</td><td><button onclick="editarHorario('${escapeHTML(h.id)}')">Editar</button> <button onclick="eliminarHorario('${escapeHTML(h.id)}')">Eliminar</button></td>`;t.appendChild(r)})}
function editarHorario(id){const h=horariosAdmin.find(x=>String(x.id)===String(id));if(!h)return;[['horarioId',h.id],['horarioEmpleado',h.id_operario],['horarioDia',h.dia],['horarioInicio',h.hora_inicio],['horarioFin',h.hora_fin]].forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v??''});const x=document.getElementById('horarioEsLibre');if(x)x.value=h.es_libre?'si':'no'}
async function guardarHorario(){const id=document.getElementById('horarioId')?.value.trim(),e=document.getElementById('horarioEmpleado')?.value,dia=document.getElementById('horarioDia')?.value,lib=document.getElementById('horarioEsLibre')?.value==='si',ini=document.getElementById('horarioInicio')?.value||'',fin=document.getElementById('horarioFin')?.value||'';if(!e||!dia)throw Error('Selecciona empleado y día.');const d={id_operario:e,empleado_id:e,dia,es_libre:lib,hora_inicio:lib?'':ini,hora_fin:lib?'':fin};if(id)await requestAPI(`/horarios/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({id,...d})});else{const all=await requestAPI('/horarios');d.id=generarIdColeccion('H',all);await requestAPI('/horarios',{method:'POST',body:JSON.stringify(d)})}await cargarHorarios()}
async function eliminarHorario(id){if(confirm('¿Eliminar este horario?')){await requestAPI(`/horarios/${encodeURIComponent(id)}`,{method:'DELETE'});await cargarHorarios()}}
async function cargarTiempos(){try{const d=await requestAPI('/tiempo');tiemposAdmin=Array.isArray(d)?d:[];renderizarTiempos(tiemposAdmin);return tiemposAdmin}catch(e){console.error(e);return[]}}
function renderizarTiempos(l=tiemposAdmin){const t=document.getElementById('listaTiempos');if(!t)return;t.innerHTML=l.length?'':'<tr><td colspan="6">No hay registros.</td></tr>';l.forEach(x=>{const r=document.createElement('tr');r.innerHTML=`<td>${escapeHTML(x.empleado||x.id_operario)}</td><td>${escapeHTML(x.fecha)}</td><td>${escapeHTML(x.hora_entrada||'')}</td><td>${escapeHTML(x.hora_salida||'')}</td><td>${escapeHTML(x.estado||'')}</td><td><button onclick="editarTiempo('${escapeHTML(x.id)}')">Editar</button> <button onclick="eliminarTiempo('${escapeHTML(x.id)}')">Eliminar</button></td>`;t.appendChild(r)})}
function editarTiempo(id){const x=tiemposAdmin.find(a=>String(a.id)===String(id));if(!x)return;[['tiempoId',x.id],['tiempoEmpleado',x.empleado||x.id_operario],['tiempoFecha',x.fecha],['tiempoEntrada',x.hora_entrada],['tiempoSalida',x.hora_salida],['tiempoEstado',x.estado]].forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v??''})}
async function guardarTiempo(){const id=document.getElementById('tiempoId')?.value.trim(),e=document.getElementById('tiempoEmpleado')?.value,f=document.getElementById('tiempoFecha')?.value,ent=document.getElementById('tiempoEntrada')?.value||'',sal=document.getElementById('tiempoSalida')?.value||'',st=document.getElementById('tiempoEstado')?.value||'En curso';if(!e||!f)throw Error('Selecciona empleado y fecha.');const d={id_operario:e,empleado:e,fecha:f,hora_entrada:ent,inicio_descanso:'',fin_descanso:'',hora_salida:sal,estado:st};if(id)await requestAPI(`/tiempo/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({id,...d})});else{const all=await requestAPI('/tiempo');d.id=generarIdColeccion('T',all);await requestAPI('/tiempo',{method:'POST',body:JSON.stringify(d)})}await cargarTiempos()}
async function eliminarTiempo(id){if(confirm('¿Eliminar este registro?')){await requestAPI(`/tiempo/${encodeURIComponent(id)}`,{method:'DELETE'});await cargarTiempos()}}
async function cargarSolicitudes(){const d=await requestAPI('/dias_libres');diasLibresAdmin=Array.isArray(d)?d:[];renderizarSolicitudes(diasLibresAdmin);return diasLibresAdmin}async function cargarDiasLibres(){return cargarSolicitudes()}async function cargarPermisos(){return cargarSolicitudes()}
function renderizarSolicitudes(l=diasLibresAdmin){const t=document.getElementById('listaSolicitudes');if(!t)return;t.innerHTML=l.length?'':'<tr><td colspan="5">No hay solicitudes.</td></tr>';l.forEach(x=>{const r=document.createElement('tr');r.innerHTML=`<td>${escapeHTML(x.id_operario)}</td><td>${escapeHTML(x.tipo)}</td><td>${escapeHTML(x.fecha)}</td><td>${escapeHTML(x.motivo)}</td><td>${escapeHTML(x.estado)}</td>`;t.appendChild(r)})}
async function cargarSelectProduccion(){await cargarSelectEmpleados(['produccionEmpleado']);const [ls,op]=await Promise.all([requestAPI('/lote_produccion'),requestAPI('/operacion')]);lotes=Array.isArray(ls)?ls:[];operaciones=Array.isArray(op)?op:[];const l=document.getElementById('id_lote'),o=document.getElementById('id_operacion');if(l){l.innerHTML='<option value="">Seleccione un lote</option>';lotes.forEach(x=>{const q=document.createElement('option');q.value=x.id;q.textContent=`Lote ${x.id} - ${x.estado_lote||''}`;l.appendChild(q)})}if(o){o.innerHTML='<option value="">Seleccione una operación</option>';operaciones.forEach(x=>{const q=document.createElement('option');q.value=x.id;q.textContent=`${x.nombre_operacion} - $${x.precio}`;o.appendChild(q)})}}
function actualizarPagoCalculado(){const s=document.getElementById('pago_calculado'),o=document.getElementById('id_operacion')?.value,c=Number(document.getElementById('cantidad_realizada')?.value||0);if(s)s.value=Number(operaciones.find(x=>String(x.id)===String(o))?.precio||0)*c}
async function guardarProduccionFormulario(){const id=document.getElementById('produccionId')?.value,emp=document.getElementById('produccionEmpleado')?.value,op=document.getElementById('id_operacion')?.value,lot=document.getElementById('id_lote')?.value,c=Number(document.getElementById('cantidad_realizada')?.value||0),r=Number(document.getElementById('cantidad_rechazada')?.value||0),fi=document.getElementById('fecha_inicio')?.value||fechaLocalISO(),ff=document.getElementById('fecha_fin')?.value||'',st=document.getElementById('estado')?.value||'En proceso';if(!emp||!op||!lot)throw Error('Selecciona empleado, operación y lote.');const x=operaciones.find(a=>String(a.id)===String(op)),d={id_operario:emp,id_operacion:op,id_lote:lot,cantidad_realizada:c,cantidad_rechazada:r,fecha_inicio:fi,fecha_fin:ff,estado:st,pago_calculated:Number(x?.precio||0)*c};if(id)await requestAPI(`/produccion/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({id,...d})});else{const all=await requestAPI('/produccion');d.id=generarIdColeccion('P',all);await requestAPI('/produccion',{method:'POST',body:JSON.stringify(d)})}await cargarProduccion()}
async function crearPersona(p){const all=await requestAPI('/personas');if(!p.id)p.id=String(p.documento||generarIdColeccion('P',all));p.correo=p.correo||p.gmail||'';const r=await requestAPI('/personas',{method:'POST',body:JSON.stringify(p)});if(Number(p.id_rol)===2)await sincronizarOperariosConPersonas();return r}
async function actualizarPersona(id,p){const a=await requestAPI(`/personas/${encodeURIComponent(id)}`),d={...a,...p,correo:p.correo||p.gmail||a.correo||a.gmail||''};const r=await requestAPI(`/personas/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify(d)});if(Number(d.id_rol)===2)await sincronizarOperariosConPersonas();return r}
function cerrarSesion(){['usuario','empleado','operario','token'].forEach(k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)});empleadoActual=null;location.href=location.pathname.toLowerCase().includes('/empleado/')?'../html/index.html':'index.html'}

async function inicializarPaginaEmpleado(){const p=location.pathname.toLowerCase();if(!p.includes('/empleado/'))return;const l=document.getElementById('logout');if(l&&!l.dataset.mainInicializado){l.onclick=cerrarSesion;l.dataset.mainInicializado='1'}const e=await obtenerEmpleadoActual(),h=document.getElementById('usuarioHeader');if(h&&e)h.textContent=`| ${nombreOperario(e)}`;
 if(p.includes('/asistencia')){await cargarAsistenciaEmpleado();[['botonEntrada',registrarEntrada],['botonDescansoInicio',iniciarDescanso],['botonDescansoFin',finalizarDescanso],['botonSalida',registrarSalida]].forEach(([id,fn])=>{const b=document.getElementById(id);if(b&&!b.dataset.mainInicializado){b.onclick=async()=>{try{await fn();await cargarAsistenciaEmpleado();alert('Registro guardado.')}catch(x){alert(x.message||'No se pudo guardar.')}};b.dataset.mainInicializado='1'}})}
 if(p.includes('/horario')){await cargarHorariosEmpleadoFinal();await cargarSolicitudesEmpleadoFinal();const f=document.getElementById('formPermiso');if(f&&!f.dataset.mainInicializado){f.onsubmit=async ev=>{ev.preventDefault();try{await enviarSolicitudEmpleadoFinal({tipo:tipoSolicitud.value,fecha:fechaSolicitud.value,motivo:motivoSolicitud.value});f.reset();await cargarSolicitudesEmpleadoFinal();alert('Solicitud enviada.')}catch(x){alert(x.message)}};f.dataset.mainInicializado='1'}}
 if(p.includes('/tareas'))await cargarTareasEmpleado();
 if(p.includes('/produccion')){await cargarProduccionEmpleadoFinal();cargarOpcionesProduccionEmpleado();const f=document.getElementById('empleadoProduccionForm');if(f&&!f.dataset.mainInicializado){f.onsubmit=async ev=>{ev.preventDefault();try{await guardarProduccionEmpleado();alert('Producción guardada.')}catch(x){alert(x.message)}};f.dataset.mainInicializado='1'}}
 if(p.includes('/perfil'))await cargarPerfilEmpleadoCompleto();
}

async function conectarColeccionesMain(){try{if(document.getElementById('horarioEmpleado'))await cargarSelectEmpleados(['horarioEmpleado']);if(document.getElementById('tiempoEmpleado'))await cargarSelectEmpleados(['tiempoEmpleado']);if(document.getElementById('produccionEmpleado'))await cargarSelectProduccion();if(document.getElementById('listaHorarios'))await cargarHorarios();if(document.getElementById('listaTiempos'))await cargarTiempos();if(document.getElementById('listaSolicitudes'))await cargarSolicitudes();const fH=document.getElementById('formHorario');if(fH&&!fH.dataset.mainInicializado){fH.onsubmit=async e=>{e.preventDefault();try{await guardarHorario();alert('Horario guardado.')}catch(x){alert(x.message)}};fH.dataset.mainInicializado='1'}const fT=document.getElementById('formTiempo');if(fT&&!fT.dataset.mainInicializado){fT.onsubmit=async e=>{e.preventDefault();try{await guardarTiempo();alert('Jornada guardada.')}catch(x){alert(x.message)}};fT.dataset.mainInicializado='1'}const fP=document.getElementById('formProduccion');if(fP&&!fP.dataset.mainInicializado){fP.onsubmit=async e=>{e.preventDefault();try{await guardarProduccionFormulario();alert('Producción guardada.')}catch(x){alert(x.message)}};fP.dataset.mainInicializado='1'}await inicializarTablaGenerica?.()}catch(e){console.error(e)}}

async function cargarProduccionEmpleadoFinal(){const e=await obtenerEmpleadoActual();if(!e?.id)return[];try{const [d,o,l]=await Promise.all([requestAPI(`/produccion?id_operario=${encodeURIComponent(e.id)}`),requestAPI('/operacion'),requestAPI('/lote_produccion')]);produccion=Array.isArray(d)?d:[];operaciones=Array.isArray(o)?o:[];lotes=Array.isArray(l)?l:[];renderizarProduccionEmpleadoFinal(produccion);return produccion}catch(x){console.error(x);return[]}}
function fechaP(p){return String(p.fecha_inicio||p.fecha||'').slice(0,10)}
function valorP(p){return Number(p.pago_calculated??0)||0}
function semanaP(f){const d=new Date(`${f}T00:00:00`),h=new Date();h.setHours(0,0,0,0);const n=h.getDay()||7,i=new Date(h);i.setDate(h.getDate()-n+1);return d>=i&&d<=h}
function mesP(f){const d=new Date(`${f}T00:00:00`),h=new Date();return !Number.isNaN(d.getTime())&&d.getMonth()===h.getMonth()&&d.getFullYear()===h.getFullYear()}
function renderizarProduccionEmpleadoFinal(l){const h=fechaLocalISO(),a=l.filter(p=>fechaP(p)===h).reduce((s,p)=>s+valorP(p),0),b=l.filter(p=>semanaP(fechaP(p))).reduce((s,p)=>s+valorP(p),0),c=l.filter(p=>mesP(fechaP(p))).reduce((s,p)=>s+valorP(p),0),f=l.filter(p=>String(p.estado||'').toLowerCase().includes('final')).length;const ids=[['statHoy',a],['statSemana',b],['statMes',c],['statActividades',f]];ids.forEach(([id,v])=>{const x=document.getElementById(id);if(x)x.textContent=id==='statActividades'?v:formatoDinero(v)});const t=document.getElementById('historialProduccion');if(t){t.innerHTML=l.length?'':'<tr><td colspan="8">No tienes producción registrada.</td></tr>';[...l].sort((x,y)=>fechaP(y).localeCompare(fechaP(x))).forEach(p=>{const o=operaciones.find(x=>String(x.id)===String(p.id_operacion));const r=document.createElement('tr');r.innerHTML=`<td>${escapeHTML(p.id)}</td><td>${escapeHTML(fechaP(p))}</td><td>${escapeHTML(o?.nombre_operacion||p.id_operacion)}</td><td>${escapeHTML(p.id_lote)}</td><td>${escapeHTML(p.cantidad_realizada)}</td><td>${escapeHTML(valorP(p))}</td><td>${escapeHTML(p.estado||'')}</td><td><button type="button" data-edit-prod="${escapeHTML(p.id)}">Editar</button></td>`;t.appendChild(r)});t.querySelectorAll('[data-edit-prod]').forEach(b=>b.onclick=()=>editarProduccionEmpleado(b.dataset.editProd))}actualizarGraficaEmpleado(l)}
function actualizarGraficaEmpleado(l){const c=document.getElementById('graficaProduccion');if(!c||typeof Chart==='undefined')return;if(window.graficaEmpleado)window.graficaEmpleado.destroy();const labels=[],data=[],h=new Date();h.setHours(0,0,0,0);for(let i=6;i>=0;i--){const d=new Date(h);d.setDate(h.getDate()-i);const f=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;labels.push(d.toLocaleDateString('es-CO',{weekday:'short',day:'2-digit'}));data.push(l.filter(p=>fechaP(p)===f).reduce((s,p)=>s+valorP(p),0))}window.graficaEmpleado=new Chart(c,{type:'bar',data:{labels,datasets:[{label:'Producción',data}]},options:{responsive:true,scales:{y:{beginAtZero:true}}}})}
function cargarOpcionesProduccionEmpleado(){const o=document.getElementById('empleadoOperacion'),l=document.getElementById('empleadoLote');if(o){o.innerHTML='<option value="">Seleccione una operación</option>';operaciones.forEach(x=>{const q=document.createElement('option');q.value=x.id;q.textContent=`${x.nombre_operacion} - $${x.precio}`;o.appendChild(q)})}if(l){l.innerHTML='<option value="">Seleccione un lote</option>';lotes.forEach(x=>{const q=document.createElement('option');q.value=x.id;q.textContent=`Lote ${x.id} - ${x.estado_lote||''}`;l.appendChild(q)})}}
function editarProduccionEmpleado(id){const p=produccion.find(x=>String(x.id)===String(id));if(!p)return;[['empleadoProduccionId',p.id],['empleadoOperacion',p.id_operacion],['empleadoLote',p.id_lote],['empleadoCantidad',p.cantidad_realizada],['empleadoRechazada',p.cantidad_rechazada],['empleadoFechaInicio',p.fecha_inicio],['empleadoFechaFin',p.fecha_fin],['empleadoEstado',p.estado||'En proceso']].forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v??''});document.getElementById('empleadoProduccionForm')?.scrollIntoView({behavior:'smooth'})}
async function guardarProduccionEmpleado(){const e=await obtenerEmpleadoActual();if(!e?.id)throw Error('No se encontró el empleado.');const id=document.getElementById('empleadoProduccionId')?.value.trim(),op=document.getElementById('empleadoOperacion')?.value,lot=document.getElementById('empleadoLote')?.value,c=Number(document.getElementById('empleadoCantidad')?.value||0),r=Number(document.getElementById('empleadoRechazada')?.value||0),fi=document.getElementById('empleadoFechaInicio')?.value||fechaLocalISO(),ff=document.getElementById('empleadoFechaFin')?.value||'',st=document.getElementById('empleadoEstado')?.value||'En proceso';if(!op||!lot||c<0)throw Error('Completa operación, lote y cantidad.');const x=operaciones.find(a=>String(a.id)===String(op)),d={id_operario:e.id,id_operacion:op,id_lote:lot,cantidad_realizada:c,cantidad_rechazada:r,fecha_inicio:fi,fecha_fin:ff,estado:st,pago_calculated:Number(x?.precio||0)*c};if(id)await requestAPI(`/produccion/${encodeURIComponent(id)}`,{method:'PUT',body:JSON.stringify({id,...d})});else{const all=await requestAPI('/produccion');d.id=generarIdColeccion('P',Array.isArray(all)?all:[]);await requestAPI('/produccion',{method:'POST',body:JSON.stringify(d)})}document.getElementById('empleadoProduccionForm')?.reset();if(document.getElementById('empleadoProduccionId'))document.getElementById('empleadoProduccionId').value='';await cargarProduccionEmpleadoFinal()}
async function cargarPerfilEmpleadoCompleto(){const e=await obtenerEmpleadoActual();if(!e)return null;const n=`${e.nombres||''} ${e.apellidos||''}`.trim(),mail=e.correo||e.gmail||'';[['perfilNombre',n],['perfilCorreo',mail],['perfilTelefono',e.telefono||''],['perfilCargo','Operario'],['perfilDocumento',e.documento||'']].forEach(([id,v])=>{const x=document.getElementById(id);if(x)x.value=v});const a=document.getElementById('perfilNombreFoto'),b=document.getElementById('perfilCargoFoto');if(a)a.textContent=n;if(b)b.textContent='Operario';return e}

const COLECCIONES_JSON=['control_calidad','defecto','empresa_contratante','lote_produccion','maquina','modulo','operacion','operario','pagos','personas','produccion','recepcion','referencia_pantalon','rendimiento','reporte_maquinaria','rol','tipo_documento','horarios','tiempo','dias_libres','tareas'];
let coleccionGenerica=[],esquemaGenerico=[],idGenericoEnEdicion='';
async function inicializarTablaGenerica(){const c=document.body.dataset.collection;if(!c||!COLECCIONES_JSON.includes(c))return;try{coleccionGenerica=await requestAPI(`/${c}`);coleccionGenerica=Array.isArray(coleccionGenerica)?coleccionGenerica:[];esquemaGenerico=[];coleccionGenerica.forEach(x=>Object.keys(x||{}).forEach(k=>{if(!esquemaGenerico.includes(k))esquemaGenerico.push(k)}));const h=document.getElementById('tituloColeccion');if(h)h.textContent=c.replaceAll('_',' ').replace(/\b\w/g,m=>m.toUpperCase());const t=document.getElementById('cabeceraGenerica'),b=document.getElementById('tablaGenerica');if(t)t.innerHTML=esquemaGenerico.map(k=>`<th>${escapeHTML(k)}</th>`).join('')+'<th>Acciones</th>';if(b){b.innerHTML=coleccionGenerica.length?'':'<tr><td colspan="99">No hay registros.</td></tr>';coleccionGenerica.forEach(x=>{const r=document.createElement('tr');r.innerHTML=esquemaGenerico.map(k=>`<td>${escapeHTML(x[k])}</td>`).join('')+`<td><button data-edit="${escapeHTML(x.id)}">Editar</button> <button data-del="${escapeHTML(x.id)}">Eliminar</button></td>`;b.appendChild(r)});b.querySelectorAll('[data-edit]').forEach(q=>q.onclick=()=>editarGenerico(q.dataset.edit));b.querySelectorAll('[data-del]').forEach(q=>q.onclick=()=>eliminarGenerico(q.dataset.del))}construirFormularioGenerico();const s=document.getElementById('estadoTabla');if(s)s.textContent=`${coleccionGenerica.length} registros`}catch(e){console.error(e);const s=document.getElementById('estadoTabla');if(s)s.textContent='No se pudo conectar con JSON Server.'}}
function construirFormularioGenerico(){const f=document.getElementById('formGenerico');if(!f)return;f.innerHTML='';esquemaGenerico.forEach(k=>{const w=document.createElement('div');w.className='campo';w.innerHTML=`<label>${escapeHTML(k)}</label><input data-field="${escapeHTML(k)}" type="${k.toLowerCase().includes('fecha')?'date':'text'}" ${k==='id'?'readonly':''}>`;f.appendChild(w)});const a=document.createElement('div');a.className='acciones-formulario';a.innerHTML='<button type="submit">Guardar</button><button type="button" id="cancelarGenerico">Cancelar</button>';f.appendChild(a);f.onsubmit=guardarGenerico;document.getElementById('cancelarGenerico').onclick=()=>{f.reset();idGenericoEnEdicion=''}}
function editarGenerico(id){const x=coleccionGenerica.find(a=>String(a.id)===String(id));if(!x)return;idGenericoEnEdicion=x.id;document.querySelectorAll('#formGenerico [data-field]').forEach(i=>i.value=x[i.dataset.field]??'')}
async function guardarGenerico(ev){ev.preventDefault();const d={};document.querySelectorAll('#formGenerico [data-field]').forEach(i=>{let v=i.value;if(['id_rol','id_tipo_documento','id_lote','id_operacion','id_maquina','cantidad','cantidad_realizada','cantidad_rechazada','cantidad_revisada','precio','pago_calculated','rendimiento'].includes(i.dataset.field)&&v!=='')v=Number(v);d[i.dataset.field]=v});const c=document.body.dataset.collection;if(idGenericoEnEdicion){d.id=idGenericoEnEdicion;await requestAPI(`/${c}/${encodeURIComponent(idGenericoEnEdicion)}`,{method:'PUT',body:JSON.stringify(d)})}else{if(!d.id){const all=await requestAPI(`/${c}`);d.id=generarIdColeccion('ID',Array.isArray(all)?all:[])}await requestAPI(`/${c}`,{method:'POST',body:JSON.stringify(d)})}idGenericoEnEdicion='';await inicializarTablaGenerica()}
async function eliminarGenerico(id){if(confirm('¿Eliminar este registro?')){await requestAPI(`/${document.body.dataset.collection}/${encodeURIComponent(id)}`,{method:'DELETE'});await inicializarTablaGenerica()}}

document.addEventListener('DOMContentLoaded',()=>{inicializarTablaGenerica()});

async function cargarDashboardEmpleadoFinal(){
 const e=await obtenerEmpleadoActual();if(!e?.id)return;
 try{const [ti,pr,ta,ho]=await Promise.all([requestAPI(`/tiempo?id_operario=${encodeURIComponent(e.id)}`),requestAPI(`/produccion?id_operario=${encodeURIComponent(e.id)}`),requestAPI(`/tareas?id_operario=${encodeURIComponent(e.id)}`),requestAPI(`/horarios?id_operario=${encodeURIComponent(e.id)}`)]);
 const tiempos=Array.isArray(ti)?ti:[],prod=Array.isArray(pr)?pr:[],tasks=Array.isArray(ta)?ta:[],hor=Array.isArray(ho)?ho:[];const hoy=fechaLocalISO(),tr=tiempos.find(x=>String(x.fecha).slice(0,10)===hoy),pd=prod.filter(x=>fechaP(x)===hoy);const horas=tr?horasTrabajadas(tr):'-',total=pd.reduce((s,x)=>s+valorP(x),0),pend=tasks.filter(x=>!String(x.estado||'').toLowerCase().includes('final')).length;const dia=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'][new Date().getDay()];const h=hor.find(x=>String(x.dia).toLowerCase()===dia.toLowerCase());[['statHorasHoy',horas],['statProduccionHoy',formatoDinero(total)],['statTareasPendientes',pend],['statProximoTurno',h?(h.es_libre?'Día libre':`${h.hora_inicio} - ${h.hora_fin}`):'Sin horario']].forEach(([id,v])=>{const x=document.getElementById(id);if(x)x.textContent=v});const b=document.getElementById('bienvenida');if(b)b.textContent=`Bienvenido, ${nombreOperario(e)}`;
 }catch(x){console.error(x)}
}

/* Actualización automática de los selectores de empleados. */
(function(){
 const ids=['horarioEmpleado','tiempoEmpleado','produccionEmpleado'];
 if(!ids.some(id=>document.getElementById(id)))return;
 let ocupado=false;
 setInterval(async()=>{if(ocupado)return;ocupado=true;try{await cargarSelectEmpleados(ids.filter(id=>document.getElementById(id)))}catch(e){console.error(e)}finally{ocupado=false}},5000);
})();
function formatoDinero(v){return Number(v||0).toLocaleString('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0})}


/* ============================================================
   CORRECCIONES FINALES - PRODUCCION Y DIAS LIBRES
   Fuente de datos: JSON Server / novaro's.json
   ============================================================ */

async function cargarProduccion() {
    try {
        const lista = await requestAPI('/produccion');
        produccion = Array.isArray(lista) ? lista : [];

        // Cargar relaciones para mostrar nombres reales.
        const [ops, lots, os] = await Promise.all([
            requestAPI('/operacion'),
            requestAPI('/lote_produccion'),
            requestAPI('/operario')
        ]);
        operaciones = Array.isArray(ops) ? ops : [];
        lotes = Array.isArray(lots) ? lots : [];
        operarios = Array.isArray(os) ? os : [];

        renderizarProduccion(produccion);
        return produccion;
    } catch (error) {
        console.error('Error cargando todas las producciones:', error);
        const tbody = document.getElementById('tablaProduccion') || document.getElementById('tabla-produccion');
        if (tbody) tbody.innerHTML = '<tr><td colspan="10">No se pudo cargar la producción.</td></tr>';
        return [];
    }
}

function renderizarProduccion(lista) {
    const tbody = document.getElementById('tablaProduccion') || document.getElementById('tabla-produccion');
    if (!tbody) return;

    const ops = operaciones || [];
    const lots = lotes || [];
    const os = operarios || [];

    if (!Array.isArray(lista) || !lista.length) {
        tbody.innerHTML = '<tr><td colspan="10">No hay registros de producción.</td></tr>';
        return;
    }

    tbody.innerHTML = lista.map(item => {
        const operario = os.find(o => String(o.id) === String(item.id_operario));
        const operacion = ops.find(o => String(o.id) === String(item.id_operacion));
        const lote = lots.find(l => String(l.id) === String(item.id_lote));
        const nombreEmpleado = operario
            ? `${operario.nombres || ''} ${operario.apellidos || ''}`.trim()
            : (item.id_operario || '—');
        const nombreOperacion = operacion?.nombre_operacion || item.id_operacion || '—';
        const nombreLote = lote ? `Lote ${lote.id}` : (item.id_lote || '—');
        const pago = Number(item.pago_calculated ?? item.pago_calculado ?? 0);

        return `<tr>
            <td>${escapeHTML(item.id)}</td>
            <td>${escapeHTML(nombreEmpleado)}</td>
            <td>${escapeHTML(nombreOperacion)}</td>
            <td>${escapeHTML(nombreLote)}</td>
            <td>${escapeHTML(item.cantidad_realizada ?? 0)}</td>
            <td>${escapeHTML(item.fecha_inicio || '—')}</td>
            <td>${escapeHTML(item.fecha_fin || '—')}</td>
            <td>${escapeHTML(item.estado || '—')}</td>
            <td>${escapeHTML(formatoDinero(pago))}</td>
            <td>
                <button type="button" data-editar-produccion="${escapeHTML(item.id)}">Editar</button>
                <button type="button" data-eliminar-produccion="${escapeHTML(item.id)}">Eliminar</button>
            </td>
        </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-editar-produccion]').forEach(btn => {
        btn.addEventListener('click', () => editarProduccion(btn.dataset.editarProduccion));
    });
    tbody.querySelectorAll('[data-eliminar-produccion]').forEach(btn => {
        btn.addEventListener('click', () => eliminarProduccion(btn.dataset.eliminarProduccion));
    });
}

function editarProduccion(id) {
    const item = (produccion || []).find(x => String(x.id) === String(id));
    if (!item) return alert('Registro de producción no encontrado.');

    const valores = {
        produccionId: item.id,
        id_produccion: item.id,
        produccionEmpleado: item.id_operario,
        id_operacion: item.id_operacion,
        id_lote: item.id_lote,
        cantidad_realizada: item.cantidad_realizada,
        cantidad_rechazada: item.cantidad_rechazada,
        fecha_inicio: String(item.fecha_inicio || '').replace(' ', 'T').slice(0,16),
        fecha_fin: String(item.fecha_fin || '').replace(' ', 'T').slice(0,16),
        estado: item.estado || '',
        pago_calculado: item.pago_calculated ?? item.pago_calculado ?? 0
    };

    Object.entries(valores).forEach(([idCampo, valor]) => {
        const el = document.getElementById(idCampo);
        if (el) el.value = valor ?? '';
    });

    const boton = document.getElementById('botonGuardarProduccion');
    if (boton) boton.innerHTML = '<i class="fa-solid fa-check"></i> Guardar Cambios';
    document.getElementById('botonCancelarProduccion')?.style.removeProperty('display');
    document.getElementById('formProduccion')?.scrollIntoView({ behavior: 'smooth' });
    actualizarPagoCalculado();
}

async function eliminarProduccion(id) {
    if (!confirm('¿Deseas eliminar este registro de producción?')) return;
    try {
        await requestAPI(`/produccion/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await cargarProduccion();
        mostrarToast('Producción eliminada correctamente.');
    } catch (error) {
        console.error(error);
        alert(error.message || 'No se pudo eliminar la producción.');
    }
}

async function guardarProduccionFormulario() {
    const id = document.getElementById('produccionId')?.value.trim() || '';
    const emp = document.getElementById('produccionEmpleado')?.value;
    const op = document.getElementById('id_operacion')?.value;
    const lote = document.getElementById('id_lote')?.value;
    const cantidad = Number(document.getElementById('cantidad_realizada')?.value || 0);
    const rechazada = Number(document.getElementById('cantidad_rechazada')?.value || 0);
    const inicio = document.getElementById('fecha_inicio')?.value || fechaLocalISO();
    const fin = document.getElementById('fecha_fin')?.value || '';
    const estado = document.getElementById('estado')?.value || 'En proceso';

    if (!emp || !op || !lote) throw new Error('Selecciona empleado, operación y lote.');
    if (cantidad < 0 || rechazada < 0) throw new Error('Las cantidades no pueden ser negativas.');

    const operacion = (operaciones || []).find(x => String(x.id) === String(op));
    const datos = {
        id_operario: emp,
        id_operacion: op,
        id_lote: lote,
        cantidad_realizada: cantidad,
        cantidad_rechazada: rechazada,
        fecha_inicio: inicio,
        fecha_fin: fin,
        estado,
        pago_calculated: Number(operacion?.precio || 0) * cantidad
    };

    if (id) {
        await requestAPI(`/produccion/${encodeURIComponent(id)}`, {
            method: 'PUT', body: JSON.stringify({ id, ...datos })
        });
    } else {
        const todos = await requestAPI('/produccion');
        datos.id = generarIdColeccion('P', Array.isArray(todos) ? todos : []);
        await requestAPI('/produccion', { method: 'POST', body: JSON.stringify(datos) });
    }

    document.getElementById('formProduccion')?.reset();
    document.getElementById('produccionId') && (document.getElementById('produccionId').value = '');
    await cargarProduccion();
    actualizarPagoCalculado();
}

async function sincronizarOperariosConPersonas() {
    try {
        const [ps, os] = await Promise.all([requestAPI('/personas'), requestAPI('/operario')]);
        const personasLista = Array.isArray(ps) ? ps : [];
        const operariosLista = Array.isArray(os) ? os : [];
        let max = operariosLista.reduce((n, o) => {
            const m = String(o.id || '').match(/(\d+)$/);
            return Math.max(n, Number(m?.[1] || 0));
        }, 0);

        for (const p of personasLista) {
            const esOperario = Number(p.id_rol) === 2;
            const activo = String(p.estado || 'Activo').toLowerCase() !== 'inactivo';
            if (!esOperario || !activo) continue;
            if (operariosLista.some(o => String(o.documento) === String(p.id))) continue;
            max++;
            const nuevo = {
                id: `OP-${String(max).padStart(3, '0')}`,
                nombres: p.nombres || '',
                apellidos: p.apellidos || '',
                estado: p.estado || 'Activo',
                telefono: p.telefono || '',
                fecha_ingreso: fechaLocalISO(),
                fecha_salida: null,
                documento: String(p.id)
            };
            await requestAPI('/operario', { method: 'POST', body: JSON.stringify(nuevo) });
            operariosLista.push(nuevo);
        }
        operarios = operariosLista;
        return operariosLista;
    } catch (e) {
        console.error('No se pudieron sincronizar los operarios:', e);
        return operarios || [];
    }
}

async function cargarSelectEmpleados(ids) {
    const lista = await sincronizarOperariosConPersonas();
    for (const id of ids) {
        const select = document.getElementById(id);
        if (!select) continue;
        const anterior = select.value;
        select.innerHTML = '<option value="">Seleccione un empleado</option>';
        lista.filter(o => String(o.estado || 'Activo').toLowerCase() !== 'inactivo').forEach(o => {
            const option = document.createElement('option');
            option.value = o.id;
            option.textContent = `${o.nombres || ''} ${o.apellidos || ''}`.trim() + ` (${o.id})`;
            select.appendChild(option);
        });
        if (anterior && [...select.options].some(o => o.value === anterior)) select.value = anterior;
    }
}

async function cargarSelectProduccion() {
    await cargarSelectEmpleados(['produccionEmpleado']);
    const [lots, ops] = await Promise.all([requestAPI('/lote_produccion'), requestAPI('/operacion')]);
    lotes = Array.isArray(lots) ? lots : [];
    operaciones = Array.isArray(ops) ? ops : [];

    const sl = document.getElementById('id_lote');
    if (sl) {
        const old = sl.value;
        sl.innerHTML = '<option value="">Seleccione un lote</option>';
        lotes.forEach(l => {
            const o = document.createElement('option');
            o.value = l.id;
            o.textContent = `Lote ${l.id} - ${l.estado_lote || ''}`;
            sl.appendChild(o);
        });
        if (old) sl.value = old;
    }

    const so = document.getElementById('id_operacion');
    if (so) {
        const old = so.value;
        so.innerHTML = '<option value="">Seleccione una operación</option>';
        operaciones.forEach(op => {
            const o = document.createElement('option');
            o.value = op.id;
            o.textContent = `${op.nombre_operacion || op.id} - $${op.precio || 0}`;
            so.appendChild(o);
        });
        if (old) so.value = old;
    }
}

function renderizarSolicitudes(lista = diasLibresAdmin) {
    const tbody = document.getElementById('listaSolicitudes');
    if (!tbody) return;

    const pendientes = { Pendiente: 0, Aprobada: 0, Rechazada: 0 };
    const listaSegura = Array.isArray(lista) ? lista : [];
    const nombres = new Map((operarios || []).map(o => [String(o.id), `${o.nombres || ''} ${o.apellidos || ''}`.trim()]));

    tbody.innerHTML = listaSegura.length ? '' : '<tr><td colspan="6">No hay solicitudes registradas.</td></tr>';

    listaSegura.forEach(s => {
        const estado = s.estado || 'Pendiente';
        if (estado in pendientes) pendientes[estado]++;
        const nombre = nombres.get(String(s.id_operario)) || s.id_operario || '—';
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${escapeHTML(nombre)}</td>
            <td>${escapeHTML(s.tipo || s.tipo_solicitud || '')}</td>
            <td>${escapeHTML(s.fecha || '')}</td>
            <td>${escapeHTML(s.motivo || s.descripcion || '')}</td>
            <td>${escapeHTML(estado)}</td>
            <td>${estado === 'Pendiente'
                ? `<button type="button" data-permiso="aprobar" data-id="${escapeHTML(s.id)}">Aprobar</button>
                   <button type="button" data-permiso="rechazar" data-id="${escapeHTML(s.id)}">Rechazar</button>`
                : '<span>Sin acciones</span>'}
                <button type="button" data-permiso="eliminar" data-id="${escapeHTML(s.id)}">Eliminar</button>
            </td>`;
        tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-permiso="aprobar"]').forEach(b => b.addEventListener('click', () => cambiarEstadoSolicitud(b.dataset.id, 'Aprobada')));
    tbody.querySelectorAll('[data-permiso="rechazar"]').forEach(b => b.addEventListener('click', () => cambiarEstadoSolicitud(b.dataset.id, 'Rechazada')));
    tbody.querySelectorAll('[data-permiso="eliminar"]').forEach(b => b.addEventListener('click', () => eliminarSolicitudAdmin(b.dataset.id)));

    for (const [id, valor] of [['resumenPendientes', pendientes.Pendiente], ['resumenAprobadas', pendientes.Aprobada], ['resumenRechazadas', pendientes.Rechazada]]) {
        const el = document.getElementById(id);
        if (el) el.textContent = valor;
    }
}

async function cargarSolicitudes() {
    try {
        await sincronizarOperariosConPersonas();
        const datos = await requestAPI('/dias_libres');
        diasLibresAdmin = Array.isArray(datos) ? datos : [];
        renderizarSolicitudes(diasLibresAdmin);
        return diasLibresAdmin;
    } catch (e) {
        console.error('Error cargando días libres:', e);
        renderizarSolicitudes([]);
        return [];
    }
}
async function cargarDiasLibres() { return cargarSolicitudes(); }
async function cargarPermisos() { return cargarSolicitudes(); }

async function cambiarEstadoSolicitud(id, estado) {
    try {
        const actual = await requestAPI(`/dias_libres/${encodeURIComponent(id)}`);
        await requestAPI(`/dias_libres/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: JSON.stringify({ ...actual, estado })
        });
        await cargarSolicitudes();
        mostrarToast(`Solicitud ${estado.toLowerCase()} correctamente.`);
    } catch (e) {
        console.error(e);
        alert(e.message || 'No se pudo actualizar la solicitud.');
    }
}

async function eliminarSolicitudAdmin(id) {
    if (!confirm('¿Eliminar esta solicitud?')) return;
    try {
        await requestAPI(`/dias_libres/${encodeURIComponent(id)}`, { method: 'DELETE' });
        await cargarSolicitudes();
    } catch (e) {
        console.error(e);
        alert(e.message || 'No se pudo eliminar la solicitud.');
    }
}

/* Inicialización final: funciona con las rutas reales /frontend/html/*.html. */
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const ruta = location.pathname.toLowerCase();

        if (document.getElementById('formProduccion') || document.getElementById('tablaProduccion')) {
            await cargarSelectProduccion();
            await cargarProduccion();
            actualizarPagoCalculado();

            const op = document.getElementById('id_operacion');
            const cant = document.getElementById('cantidad_realizada');
            op?.addEventListener('change', actualizarPagoCalculado);
            cant?.addEventListener('input', actualizarPagoCalculado);

            const form = document.getElementById('formProduccion');
            const boton = document.getElementById('botonGuardarProduccion');
            if (boton) {
                const nuevo = boton.cloneNode(true);
                boton.replaceWith(nuevo);
                nuevo.addEventListener('click', async ev => {
                    ev.preventDefault();
                    try { await guardarProduccionFormulario(); mostrarToast('Producción guardada correctamente.'); }
                    catch (e) { console.error(e); alert(e.message || 'No se pudo guardar.'); }
                });
            }
            form?.addEventListener('submit', ev => ev.preventDefault());
        }

        if (document.getElementById('listaSolicitudes')) {
            await cargarSolicitudes();
        }
    } catch (e) {
        console.error('Error en inicialización final:', e);
    }
});
/* NOVARO'S V3 - capa final de administracion y empleado */
(function(){
  const API = (typeof API_URL === 'string' ? API_URL : 'http://localhost:3000');
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>'"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  async function api(path, opts={}){
    const r=await fetch(API+path,{headers:{'Content-Type':'application/json',...(opts.headers||{})},...opts});
    if(!r.ok){let t='';try{t=await r.text()}catch{};throw new Error(`${opts.method||'GET'} ${path}: ${r.status} ${t}`)}
    return r.status===204?null:r.json();
  }
  const today=()=>new Date().toISOString().slice(0,10);
  const arr=v=>Array.isArray(v)?v:[];
  const byId=(a,id)=>a.find(x=>String(x.id)===String(id));
  const nextId=(items,prefix)=>{
    let n=items.reduce((m,x)=>{const z=String(x.id||'').match(/(\d+)$/);return Math.max(m,z?Number(z[1]):0)},0)+1;
    return `${prefix}${String(n).padStart(3,'0')}`;
  };
  async function ensureOperarios(){
    const [personas,roles,ops]=await Promise.all([api('/personas'),api('/rol'),api('/operario')]);
    const roleOperario=roles.find(r=>/empleado|operario|trabajador/i.test(r.descripcion||''));
    const current=arr(ops); let changed=false;
    for(const p of arr(personas)){
      const isEmployee=roleOperario ? String(p.id_rol)===String(roleOperario.id) : String(p.id)!=='1010000001' && String(p.id)!=='1010000002';
      if(!isEmployee) continue;
      if(!current.some(o=>String(o.documento)===String(p.id))){
        const o={id:nextId(current,'OP-'),nombres:p.nombres||'',apellidos:p.apellidos||'',estado:p.estado||'Activo',telefono:p.telefono||'',fecha_ingreso:today(),fecha_salida:null,documento:String(p.id)};
        await api('/operario',{method:'POST',body:JSON.stringify(o)}); current.push(o); changed=true;
      }
    }
    return current;
  }
  async function employee(){
    let raw=null; try{raw=JSON.parse(localStorage.getItem('empleado')||sessionStorage.getItem('empleado')||'null')}catch{}
    if(raw && raw.id && String(raw.id).startsWith('OP-')) return raw;
    if(raw && raw.id){const ops=await api('/operario');const o=ops.find(x=>String(x.documento)===String(raw.id));if(o)return o;}
    const usuario=localStorage.getItem('usuario')||sessionStorage.getItem('usuario');
    const [ps,ops]=await Promise.all([api('/personas'),api('/operario')]);
    const p=ps.find(x=>String(x.nombre_usuario)===String(usuario)||String(x.gmail)===String(usuario)||String(x.correo)===String(usuario)||String(x.id)===String(usuario));
    return p?ops.find(x=>String(x.documento)===String(p.id))||null:null;
  }

  /* ---------- ADMIN: selects dinamicos ---------- */
  async function fillSelect(id, items, label){
    const s=$(id); if(!s)return;
    const old=s.value; s.innerHTML='<option value="">Seleccione...</option>';
    for(const x of items){const o=document.createElement('option');o.value=x.id;o.textContent=typeof label==='function'?label(x):label?x[label]:x.id;s.appendChild(o)}
    if([...s.options].some(o=>String(o.value)===String(old)))s.value=old;
  }
  async function adminData(){
    const names=['personas','operario','lote_produccion','operacion','maquina','modulo','referencia_pantalon','empresa_contratante','rol','tipo_documento','control_calidad','produccion'];
    const out={}; await Promise.all(names.map(async n=>out[n]=arr(await api('/'+n)))); return out;
  }

  /* ---------- CRUD generico para 21 tablas ---------- */
  const schemas={
    personas:['id','nombres','apellidos','estado','telefono','genero','id_rol','gmail','nombre_usuario','contrasena','id_tipo_documento','correo'],
    operario:['id','nombres','apellidos','estado','telefono','fecha_ingreso','fecha_salida','documento'],
    horarios:['id','id_operario','empleado_id','dia','es_libre','hora_inicio','hora_fin'],
    tiempo:['id','id_operario','empleado','fecha','hora_entrada','inicio_descanso','fin_descanso','hora_salida','estado'],
    dias_libres:['id','id_operario','tipo','fecha','motivo','estado'],
    produccion:['id','fecha_inicio','fecha_fin','cantidad_realizada','cantidad_rechazada','estado','pago_calculated','id_lote','id_operario','id_operacion'],
    tareas:['id','id_operario','titulo','descripcion','estado','fecha_asignacion','fecha_limite','id_operacion','id_lote','cantidad_planificada','fecha_inicio','fecha_finalizacion','id_produccion'],
    control_calidad:['id','fecha_revision','cantidad_revisada','cantidad_rechazada','observaciones','id_lote','id_operacion'],
    defecto:['id','nombre_defecto','descripcion','tipo_defecto','arreglo','id_control','id_lote','id_supervisor'],
    empresa_contratante:['id','nombre_empresa','nit','telefono','correo'],
    lote_produccion:['id','fecha_recepcion','fecha_entrega','cantidad_prendas','estado_lote','observaciones','id_referencia','id_empresa','id_supervisor'],
    referencia_pantalon:['id','codigo_referencia','nombre_referencia','descripcion','observaciones'],
    maquina:['id','codigo_maquina','tipo_maquina','estado','condiciones','id_modulo'],
    modulo:['id','codigo_maquina','nombre_modulo','descripcion','id_supervisor'],
    operacion:['id','nombre_operacion','descripcion','precio','id_maquina'],
    pagos:['id','cantidad','estado','metodo','rendimiento','id_operario'],
    rol:['id','descripcion'],
    tipo_documento:['id','nombre_tipo','descripcion'],
    recepcion:['id','id_personas','telefonos','nit','cantidad','observaciones','id_empresa'],
    rendimiento:['id','fecha_hora','cantidad_realizada','hora_inicio','hora_fin','descripcion','cantidad_rechazada','id_maquina','id_operario'],
    reporte_maquinaria:['id','id_maquina','descripcion','observaciones','nombre_maquina']
  };
  const relationLabels={id_operario:x=>{const o=window.__adm?.operario?.find(a=>String(a.id)===String(x.id));return o?`${o.nombres} ${o.apellidos} (${o.id})`:x.id},empleado_id:x=>x.id,id_lote:x=>{const l=window.__adm?.lote_produccion?.find(a=>String(a.id)===String(x.id));return l?`${l.id} - ${l.estado_lote||''}`:x.id},id_operacion:x=>{const o=window.__adm?.operacion?.find(a=>String(a.id)===String(x.id));return o?`${o.id} - ${o.nombre_operacion}`:x.id},id_maquina:x=>{const m=window.__adm?.maquina?.find(a=>String(a.id)===String(x.id));return m?`${m.id} - ${m.codigo_maquina}`:x.id},id_modulo:x=>{const m=window.__adm?.modulo?.find(a=>String(a.id)===String(x.id));return m?`${m.id} - ${m.nombre_modulo}`:x.id},id_referencia:x=>{const r=window.__adm?.referencia_pantalon?.find(a=>String(a.id)===String(x.id));return r?`${r.id} - ${r.codigo_referencia}`:x.id},id_empresa:x=>{const e=window.__adm?.empresa_contratante?.find(a=>String(a.id)===String(x.id));return e?`${e.id} - ${e.nombre_empresa}`:x.id},id_rol:x=>{const r=window.__adm?.rol?.find(a=>String(a.id)===String(x.id));return r?`${r.id} - ${r.descripcion}`:x.id},id_tipo_documento:x=>{const r=window.__adm?.tipo_documento?.find(a=>String(a.id)===String(x.id));return r?`${r.id} - ${r.nombre_tipo}`:x.id},id_personas:x=>{const p=window.__adm?.personas?.find(a=>String(a.id)===String(x.id));return p?`${p.nombres} ${p.apellidos}`:x.id},id_supervisor:x=>{const p=window.__adm?.personas?.find(a=>String(a.id)===String(x.id));return p?`${p.nombres} ${p.apellidos}`:x.id},id_control:x=>{const c=window.__adm?.control_calidad?.find(a=>String(a.id)===String(x.id));return c?`Control ${c.id} - ${c.fecha_revision||''}`:x.id},id_produccion:x=>{const p=window.__adm?.produccion?.find(a=>String(a.id)===String(x.id));return p?`Producción ${p.id}`:x.id}};
  function inputFor(k,v){
    if(k==='id') return `<input name="${k}" value="${esc(v)}" ${v?'readonly':''}>`;
    if(k.includes('fecha')||k==='fecha'||k==='fecha_hora') return `<input type="${k==='fecha_hora'?'datetime-local':'date'}" name="${k}" value="${esc(v||'').replace(' ','T')}">`;
    if(k.startsWith('hora_')||k.includes('descanso')||k==='hora_inicio'||k==='hora_fin') return `<input type="time" name="${k}" value="${esc(v||'')}">`;
    if(k==='es_libre') return `<select name="${k}"><option value="false" ${v===false?'selected':''}>No</option><option value="true" ${v===true?'selected':''}>Sí</option></select>`;
    const rel=relationLabels[k]; if(rel && window.__adm){let items=[];const map={id_operario:'operario',empleado_id:'operario',id_lote:'lote_produccion',id_operacion:'operacion',id_maquina:'maquina',id_modulo:'modulo',id_referencia:'referencia_pantalon',id_empresa:'empresa_contratante',id_rol:'rol',id_tipo_documento:'tipo_documento',id_personas:'personas',id_supervisor:'personas',id_control:'control_calidad',id_produccion:'produccion'};items=window.__adm[map[k]]||[];return `<select name="${k}"><option value="">Seleccione...</option>${items.map(x=>`<option value="${esc(x.id)}" ${String(x.id)===String(v)?'selected':''}>${esc(rel(x))}</option>`).join('')}</select>`}
    if(k==='estado'||k==='estado_lote'||k==='tipo_defecto'||k==='metodo') return `<input name="${k}" value="${esc(v)}">`;
    if(typeof v==='number'||/cantidad|precio|rendimiento/i.test(k)) return `<input type="number" step="any" name="${k}" value="${esc(v??'')}">`;
    return `<input name="${k}" value="${esc(v??'')}">`;
  }
  async function genericPage(){
    const col=document.body.dataset.collection; if(!col||!schemas[col])return;
    window.__adm=await adminData(); if(col==='operario') await ensureOperarios().then(async()=>window.__adm.operario=await api('/operario'));
    const data=arr(await api('/'+col)); const root=$('crudApp'); if(!root)return;
    root.innerHTML=`<div class="panel"><h1>${esc(document.title.replace(' | NOVARO\'S',''))}</h1><p>Los datos se guardan directamente en <code>novaro's.json</code> mediante JSON Server.</p><form id="crudForm"><div id="crudFields"></div><button>Guardar</button> <button type="button" id="crudCancel">Limpiar</button></form></div><div class="panel"><h2>Registros</h2><div style="overflow:auto"><table><thead><tr>${schemas[col].map(k=>`<th>${esc(k)}</th>`).join('')}<th>Acciones</th></tr></thead><tbody id="crudBody"></tbody></table></div></div>`;
    const fields=$('crudFields'); const renderForm=o=>fields.innerHTML=schemas[col].map(k=>`<div class="campo"><label>${esc(k)}</label>${inputFor(k,o?.[k])}</div>`).join(''); renderForm({});
    const body=$('crudBody'); const render=()=>{body.innerHTML=data.map((o,i)=>`<tr>${schemas[col].map(k=>`<td>${esc(o[k]??'')}</td>`).join('')}<td><button type="button" data-edit="${i}">Editar</button> <button type="button" data-del="${i}">Eliminar</button></td></tr>`).join('')||`<tr><td colspan="${schemas[col].length+1}">Sin registros</td></tr>`};render();
    $('crudCancel').onclick=()=>renderForm({});
    $('crudForm').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target),o={};for(const k of schemas[col]){let v=fd.get(k);if(v===''||v===null) v=null;if(k==='es_libre')v=v==='true';else if(['cantidad_prendas','cantidad_revisada','cantidad_rechazada','cantidad_realizada','cantidad','precio','rendimiento','cantidad_planificada'].includes(k)&&v!==null)v=Number(v);o[k]=v}const existing=data.find(x=>String(x.id)===String(o.id));if(existing) await api(`/${col}/${encodeURIComponent(existing.id)}`,{method:'PUT',body:JSON.stringify(o)});else await api('/'+col,{method:'POST',body:JSON.stringify(o)});location.reload()};
    body.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const i=Number(b.dataset.edit??-1);if(b.dataset.edit!==undefined){renderForm(data[i]);window.scrollTo({top:0,behavior:'smooth'})}else if(b.dataset.del!==undefined){if(confirm('¿Eliminar este registro?')){await api(`/${col}/${encodeURIComponent(data[i].id)}`,{method:'DELETE'});location.reload()}}};
  }

  /* ---------- Formularios especiales ---------- */
  async function specialPage(){
    const type=document.body.dataset.special; if(!type)return;
    window.__adm=await adminData(); if(window.__adm.personas) await ensureOperarios().then(async()=>window.__adm.operario=await api('/operario'));
    const root=$('specialApp'); if(!root)return;
    if(type==='control_calidad') return qcPage(root);
    if(type==='modulo') return modulePage(root);
    if(type==='config') return configPage(root);
    if(type==='tarea') return taskPage(root);
    if(type==='lote') return simpleSpecial(root,'lote_produccion');
    if(type==='referencia') return simpleSpecial(root,'referencia_pantalon');
    if(type==='maquina') return simpleSpecial(root,'maquina');
    if(type==='operacion') return simpleSpecial(root,'operacion');
    if(type==='pagos') return simpleSpecial(root,'pagos');
    if(type==='recepcion') return simpleSpecial(root,'recepcion');
  }
  function wrap(title,form,table=''){return `<div class="panel"><h1>${title}</h1>${form}</div>${table?`<div class="panel">${table}</div>`:''}`}
  async function simpleSpecial(root,col){
    let data=arr(await api('/'+col)); const fields=schemas[col];
    root.innerHTML=wrap(document.title,`<form id="specialForm"><input type="hidden" name="_editing"><div class="grid">${fields.map(k=>`<div class="campo"><label>${esc(k)}</label>${inputFor(k,'')}</div>`).join('')}</div><button>Guardar</button> <button type="button" id="specialClear">Nuevo</button></form>`,`<h2>Registros</h2><div style="overflow:auto"><table><thead><tr>${fields.map(k=>`<th>${esc(k)}</th>`).join('')}<th>Acciones</th></tr></thead><tbody id="specialBody">${data.map((o,i)=>`<tr>${fields.map(k=>`<td>${esc(o[k]??'')}</td>`).join('')}<td><button type="button" data-edit="${i}">Editar</button> <button type="button" data-del="${i}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>`);
    const form=$('specialForm'), body=$('specialBody');
    const clear=()=>{form.reset();form.elements._editing.value='';if(form.elements.id)form.elements.id.value=''};
    $('specialClear').onclick=clear;
    form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),o={};for(const k of fields){let v=fd.get(k);if(v==='')v=null;if(['cantidad_prendas','cantidad','precio','rendimiento','id_lote','id_maquina','id_modulo','id_referencia'].includes(k)&&v!==null&&v!=='')v=Number(v);o[k]=v}const editing=fd.get('_editing');if(editing){await api('/'+col+'/'+encodeURIComponent(editing),{method:'PUT',body:JSON.stringify(o)})}else{if(!o.id)o.id=nextId(data,col==='pagos'?'P-':'');await api('/'+col,{method:'POST',body:JSON.stringify(o)})}location.reload()};
    body.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{const x=data[+b.dataset.edit];form.elements._editing.value=x.id;for(const k of fields)if(form.elements[k])form.elements[k].value=x[k]??'';window.scrollTo({top:0,behavior:'smooth'})});
    body.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const x=data[+b.dataset.del];if(confirm('¿Eliminar este registro?')){await api('/'+col+'/'+encodeURIComponent(x.id),{method:'DELETE'});location.reload()}});
  }

  async function qcPage(root){
    const qc=arr(await api('/control_calidad')), defects=arr(await api('/defecto'));
    root.innerHTML=wrap('Control de Calidad + Defecto',`<form id="qcForm"><input type="hidden" name="qc_id"><input type="hidden" name="def_id"><div class="grid"><div class="campo"><label>Fecha revisión</label><input type="date" name="fecha_revision" value="${today()}"></div><div class="campo"><label>Cantidad revisada</label><input type="number" name="cantidad_revisada" required></div><div class="campo"><label>Cantidad rechazada</label><input type="number" name="cantidad_rechazada" required></div><div class="campo"><label>Lote</label>${inputFor('id_lote','')}</div><div class="campo"><label>Operación</label>${inputFor('id_operacion','')}</div><div class="campo"><label>Observaciones</label><textarea name="observaciones"></textarea></div><hr><div class="campo"><label>Nombre defecto</label><input name="nombre_defecto"></div><div class="campo"><label>Descripción defecto</label><textarea name="descripcion"></textarea></div><div class="campo"><label>Tipo defecto</label><input name="tipo_defecto"></div><div class="campo"><label>Arreglo</label><textarea name="arreglo"></textarea></div></div><button>Guardar control y defecto</button> <button type="button" id="qcNew">Nuevo</button></form>`,`<h2>Controles registrados</h2><table><thead><tr><th>ID</th><th>Fecha</th><th>Revisadas</th><th>Rechazadas</th><th>Lote</th><th>Defecto</th><th>Editar</th></tr></thead><tbody>${qc.map((x,i)=>{const d=defects.find(z=>String(z.id_control)===String(x.id));return `<tr><td>${esc(x.id)}</td><td>${esc(x.fecha_revision)}</td><td>${esc(x.cantidad_revisada)}</td><td>${esc(x.cantidad_rechazada)}</td><td>${esc(x.id_lote)}</td><td>${esc(d?.nombre_defecto||'—')}</td><td><button data-i="${i}">Editar</button></td></tr>`}).join('')}</tbody></table>`);
    const form=$('qcForm');const fill=(x,d)=>{for(const k of ['qc_id','fecha_revision','cantidad_revisada','cantidad_rechazada','id_lote','id_operacion','observaciones']){const el=form.elements[k];if(el)el.value=k==='qc_id'?(x?.id||''):(x?.[k]??'')}for(const k of ['def_id','nombre_defecto','descripcion','tipo_defecto','arreglo']){const el=form.elements[k];if(el)el.value=k==='def_id'?(d?.id||''):(d?.[k]??'')}};fill(null,null);
    form.onsubmit=async e=>{e.preventDefault();const f=new FormData(form),x={id:f.get('qc_id')||nextId(qc,''),fecha_revision:f.get('fecha_revision'),cantidad_revisada:Number(f.get('cantidad_revisada')||0),cantidad_rechazada:Number(f.get('cantidad_rechazada')||0),observaciones:f.get('observaciones'),id_lote:Number(f.get('id_lote')),id_operacion:Number(f.get('id_operacion'))};const old=qc.find(z=>String(z.id)===String(f.get('qc_id')));await api('/control_calidad'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(x)});const d0=defects.find(z=>String(z.id_control)===String(x.id));const d={id:f.get('def_id')||nextId(defects,''),nombre_defecto:f.get('nombre_defecto'),descripcion:f.get('descripcion'),tipo_defecto:f.get('tipo_defecto'),arreglo:f.get('arreglo'),id_control:Number(x.id),id_lote:x.id_lote,id_supervisor:'1010000002'};if(d.nombre_defecto||d.descripcion){await api('/defecto'+(d0?'/'+d0.id:''),{method:d0?'PUT':'POST',body:JSON.stringify(d)})}location.reload()};
    $('qcNew').onclick=()=>fill(null,null);root.querySelectorAll('tbody button').forEach(b=>b.onclick=()=>{const x=qc[Number(b.dataset.i)],d=defects.find(z=>String(z.id_control)===String(x.id));fill(x,d);window.scrollTo({top:0,behavior:'smooth'})});
  }
  async function modulePage(root){
    const mods=arr(await api('/modulo')), machines=arr(await api('/maquina'));
    root.innerHTML=wrap('Módulo + Máquina',`<form id="modForm"><input type="hidden" name="module_id"><input type="hidden" name="machine_id"><div class="grid"><div class="campo"><label>Código del módulo</label><input name="codigo_maquina" required></div><div class="campo"><label>Nombre módulo</label><input name="nombre_modulo" required></div><div class="campo"><label>Descripción</label><textarea name="descripcion"></textarea></div><div class="campo"><label>Supervisor</label>${inputFor('id_supervisor','')}</div><h3>Máquina asociada (se guarda junto al módulo)</h3><div class="campo"><label>Código máquina</label><input name="machine_codigo" required></div><div class="campo"><label>Tipo máquina</label><input name="machine_tipo"></div><div class="campo"><label>Estado</label><input name="machine_estado" value="Operativa"></div><div class="campo"><label>Condiciones</label><textarea name="machine_condiciones"></textarea></div></div><button>Guardar módulo + máquina</button></form>`,`<h2>Módulos registrados</h2><table><thead><tr><th>ID</th><th>Módulo</th><th>Máquina</th><th>Estado</th><th>Editar</th></tr></thead><tbody>${mods.map((m,i)=>{const ma=machines.find(x=>String(x.id_modulo)===String(m.id));return `<tr><td>${esc(m.id)}</td><td>${esc(m.nombre_modulo)}</td><td>${esc(ma?.codigo_maquina||'')}</td><td>${esc(ma?.estado||'')}</td><td><button data-i="${i}">Editar</button></td></tr>`}).join('')}</tbody></table>`);
    const form=$('modForm');const fill=(m,ma)=>{for(const k of ['module_id','codigo_maquina','nombre_modulo','descripcion','id_supervisor'])form.elements[k].value=m?.[k]??'';for(const k of ['machine_id','machine_codigo','machine_tipo','machine_estado','machine_condiciones'])form.elements[k].value=k==='machine_id'?(ma?.id||''):(k==='machine_codigo'?(ma?.codigo_maquina||''):(k==='machine_tipo'?(ma?.tipo_maquina||''):(k==='machine_estado'?(ma?.estado||''):(ma?.condiciones||''))))};fill();
    form.onsubmit=async e=>{e.preventDefault();const f=new FormData(form),mid=f.get('module_id')||nextId(mods,''),m={id:mid,codigo_maquina:f.get('codigo_maquina'),nombre_modulo:f.get('nombre_modulo'),descripcion:f.get('descripcion'),id_supervisor:f.get('id_supervisor')};const old=mods.find(x=>String(x.id)===String(mid));await api('/modulo'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(m)});const ma={id:f.get('machine_id')||nextId(machines,''),codigo_maquina:f.get('machine_codigo'),tipo_maquina:f.get('machine_tipo'),estado:f.get('machine_estado'),condiciones:f.get('machine_condiciones'),id_modulo:mid};const oldm=machines.find(x=>String(x.id)===String(ma.id));await api('/maquina'+(oldm?'/'+oldm.id:''),{method:oldm?'PUT':'POST',body:JSON.stringify(ma)});location.reload()};
    root.querySelectorAll('tbody button').forEach(b=>b.onclick=()=>{const m=mods[Number(b.dataset.i)],ma=machines.find(x=>String(x.id_modulo)===String(m.id));fill(m,ma);window.scrollTo({top:0,behavior:'smooth'})});
  }
  async function configPage(root){
    const roles=arr(await api('/rol')),docs=arr(await api('/tipo_documento'));
    root.innerHTML=wrap('Configuración: Roles y Tipos de Documento',`<div class="grid"><form id="roleForm" class="panel"><h2>Rol</h2><input type="hidden" name="id"><div class="campo"><label>Descripción</label><input name="descripcion" required></div><button>Guardar rol</button></form><form id="docForm" class="panel"><h2>Tipo de documento</h2><input type="hidden" name="id"><div class="campo"><label>Nombre</label><input name="nombre_tipo" required></div><div class="campo"><label>Descripción</label><input name="descripcion"></div><button>Guardar tipo</button></form></div>`,`<h2>Roles</h2><table><thead><tr><th>ID</th><th>Descripción</th><th>Editar</th></tr></thead><tbody>${roles.map((x,i)=>`<tr><td>${esc(x.id)}</td><td>${esc(x.descripcion)}</td><td><button data-r="${i}">Editar</button></td></tr>`).join('')}</tbody></table><h2>Tipos de documento</h2><table><thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Editar</th></tr></thead><tbody>${docs.map((x,i)=>`<tr><td>${esc(x.id)}</td><td>${esc(x.nombre_tipo)}</td><td>${esc(x.descripcion)}</td><td><button data-d="${i}">Editar</button></td></tr>`).join('')}</tbody></table>`);
    $('roleForm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));const old=roles.find(x=>String(x.id)===String(o.id));if(old)await api('/rol/'+encodeURIComponent(old.id),{method:'PUT',body:JSON.stringify(o)});else{if(!o.id)o.id=nextId(roles,'');await api('/rol',{method:'POST',body:JSON.stringify(o)})}location.reload()};$('docForm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));const old=docs.find(x=>String(x.id)===String(o.id));if(old)await api('/tipo_documento/'+encodeURIComponent(old.id),{method:'PUT',body:JSON.stringify(o)});else{if(!o.id)o.id='DOC-'+String(docs.length+1).padStart(3,'0');await api('/tipo_documento',{method:'POST',body:JSON.stringify(o)})}location.reload()};root.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const x=roles[+b.dataset.r];$('roleForm').id.value=x.id;$('roleForm').descripcion.value=x.descripcion});root.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const x=docs[+b.dataset.d];$('docForm').id.value=x.id;$('docForm').nombre_tipo.value=x.nombre_tipo;$('docForm').descripcion.value=x.descripcion||''});
  }
  async function taskPage(root){
    const tasks=arr(await api('/tareas'));
    root.innerHTML=wrap('Gestión de Tareas',`<form id="taskForm"><input type="hidden" name="id"><div class="grid"><div class="campo"><label>Empleado</label>${inputFor('id_operario','')}</div><div class="campo"><label>Título</label><input name="titulo" required></div><div class="campo"><label>Descripción</label><textarea name="descripcion"></textarea></div><div class="campo"><label>Estado</label><select name="estado"><option>Pendiente</option><option>En proceso</option><option>En espera</option><option>Finalizada</option></select></div><div class="campo"><label>Fecha asignación</label><input type="date" name="fecha_asignacion" value="${today()}"></div><div class="campo"><label>Fecha límite</label><input type="date" name="fecha_limite"></div><div class="campo"><label>Operación</label>${inputFor('id_operacion','')}</div><div class="campo"><label>Lote</label>${inputFor('id_lote','')}</div><div class="campo"><label>Cantidad planificada</label><input type="number" min="0" name="cantidad_planificada" value="0"></div></div><button>Guardar tarea</button> <button type="button" id="taskNew">Nueva tarea</button></form>`,`<h2>Tareas</h2><table><thead><tr><th>ID</th><th>Empleado</th><th>Título</th><th>Estado</th><th>Operación</th><th>Lote</th><th>Editar</th></tr></thead><tbody>${tasks.map((x,i)=>`<tr><td>${esc(x.id)}</td><td>${esc(x.id_operario)}</td><td>${esc(x.titulo)}</td><td>${esc(x.estado)}</td><td>${esc(x.id_operacion)}</td><td>${esc(x.id_lote)}</td><td><button type="button" data-i="${i}">Editar</button></td></tr>`).join('')}</tbody></table>`);
    const form=$('taskForm');$('taskNew').onclick=()=>form.reset();
    form.onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(form));o.id=o.id||nextId(tasks,'TA-');o.cantidad_planificada=Number(o.cantidad_planificada||0);o.fecha_inicio=o.fecha_inicio||null;o.fecha_finalizacion=o.fecha_finalizacion||null;o.id_produccion=o.id_produccion||null;const old=tasks.find(x=>String(x.id)===String(o.id));await api('/tareas'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(o)});location.reload()};
    root.querySelectorAll('tbody button').forEach(b=>b.onclick=()=>{const x=tasks[+b.dataset.i];for(const k of Object.keys(x))if(form.elements[k])form.elements[k].value=x[k]??''});
  }

  /* ---------- Empleado: tareas y produccion ---------- */
  async function employeeTasks(){
    const e=await employee(); if(!e)return; const tasks=arr(await api('/tareas?id_operario='+encodeURIComponent(e.id))); const cols={Pendiente:$('colPendiente'),'En proceso':$('colEnProceso'),'En espera':$('colEnEspera'),Finalizada:$('colFinalizada')};Object.values(cols).forEach(x=>{if(x)x.innerHTML=''})
    for(const t of tasks){let st=/final/i.test(t.estado)?'Finalizada':/proceso/i.test(t.estado)?'En proceso':/espera/i.test(t.estado)?'En espera':'Pendiente';const c=cols[st];if(!c)continue;const d=document.createElement('div');d.className='tarea';d.innerHTML=`<h3>${esc(t.titulo)}</h3><p>${esc(t.descripcion)}</p><small>${esc(t.fecha_limite||'')}</small><div style="margin-top:10px">${st==='Pendiente'?'<button data-start>Empezar</button>':''}${st==='En proceso'?'<button data-finish>Finalizar</button>':''}</div>`;d.querySelector('[data-start]')?.addEventListener('click',()=>changeTask(t,'En proceso'));d.querySelector('[data-finish]')?.addEventListener('click',()=>changeTask(t,'Finalizada'));c.appendChild(d)}
    Object.entries(cols).forEach(([s,c])=>{if(c&&!c.children.length)c.innerHTML=`<p>No hay tareas ${s.toLowerCase()}.</p>`});
  }
  async function syncProductionFromTask(t,status){
    if(status!=='Finalizada')return null; const e=await employee(); if(!e)return; const ps=arr(await api('/produccion')), ops=arr(await api('/operacion')); const op=ops.find(x=>String(x.id)===String(t.id_operacion)); const qty=Number(t.cantidad_planificada||0);const p={id:nextId(ps,'P-'),fecha_inicio:t.fecha_inicio||today(),fecha_fin:today(),cantidad_realizada:qty,cantidad_rechazada:0,estado:'Finalizado',pago_calculated:qty*Number(op?.precio||0),id_lote:t.id_lote,id_operario:e.id,id_operacion:t.id_operacion};await api('/produccion',{method:'POST',body:JSON.stringify(p)});await syncRendimiento(p);return p;
  }
  async function syncRendimiento(p){const rs=arr(await api('/rendimiento'));const ms=arr(await api('/maquina'));const op=arr(await api('/operacion')).find(x=>String(x.id)===String(p.id_operacion));const r={id:nextId(rs,''),fecha_hora:(p.fecha_inicio||today())+' 00:00:00',cantidad_realizada:Number(p.cantidad_realizada||0),hora_inicio:'00:00:00',hora_fin:'00:00:00',descripcion:'Rendimiento generado automáticamente desde producción',cantidad_rechazada:Number(p.cantidad_rechazada||0),id_maquina:op?.id_maquina||null,id_operario:p.id_operario};await api('/rendimiento',{method:'POST',body:JSON.stringify(r)});return r}
  async function changeTask(t,status){const patch={estado:status};if(status==='En proceso')patch.fecha_inicio=t.fecha_inicio||today();if(status==='Finalizada'){patch.fecha_inicio=t.fecha_inicio||today();patch.fecha_finalizacion=t.fecha_finalizacion||today()}const p=await syncProductionFromTask(t,status);if(p)patch.id_produccion=p.id;await api('/tareas/'+encodeURIComponent(t.id),{method:'PUT',body:JSON.stringify({...t,...patch})});await employeeTasks()}

  async function employeeProduction(){
    const e=await employee();
    if(!e) return;
    const [ps,ops,lots]=await Promise.all([
      api('/produccion?id_operario='+encodeURIComponent(e.id)),
      api('/operacion'),
      api('/lote_produccion')
    ]);
    const root=$('empleadoProduccionForm');
    if(root){
      const op=$('empleadoOperacion');
      const lo=$('empleadoLote');
      if(op){
        op.innerHTML='<option value="">Seleccione operación</option>'+ops.map(x=>`<option value="${esc(x.id)}">${esc(x.nombre_operacion)} - $${esc(x.precio)}</option>`).join('');
      }
      if(lo){
        lo.innerHTML='<option value="">Seleccione lote</option>'+lots.map(x=>`<option value="${esc(x.id)}">${esc(x.id)} - ${esc(x.estado_lote)}</option>`).join('');
      }
      renderEmployeeProduction(ps,ops,lots);
      if(!root.dataset.v3){
        root.dataset.v3='1';
        root.addEventListener('submit',async ev=>{
          ev.preventDefault();
          const o={
            id:$('empleadoProduccionId').value||nextId(ps,'P-'),
            id_operario:e.id,
            id_operacion:$('empleadoOperacion').value,
            id_lote:$('empleadoLote').value,
            cantidad_realizada:Number($('empleadoCantidad').value||0),
            cantidad_rechazada:Number($('empleadoRechazada').value||0),
            fecha_inicio:$('empleadoFechaInicio').value||today(),
            fecha_fin:$('empleadoFechaFin').value||today(),
            estado:$('empleadoEstado').value||'Finalizado',
            pago_calculated:0
          };
          const opData=ops.find(x=>String(x.id)===String(o.id_operacion));
          o.pago_calculated=o.cantidad_realizada*Number(opData?.precio||0);
          const old=ps.find(x=>String(x.id)===String(o.id));
          await api('/produccion'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(o)});
          if(!old) await syncRendimiento(o);
          location.reload();
        });
      }
    } else {
      renderEmployeeProduction(ps,ops,lots);
    }
  }
  function renderEmployeeProduction(ps,ops,lots){
    const tbody=$('historialProduccion');
    const money=n=>new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0}).format(Number(n||0));
    const dateOf=x=>String(x.fecha_inicio||x.fecha||'').slice(0,10);
    const now=new Date(),monday=new Date(now);monday.setDate(now.getDate()-(now.getDay()||7)+1);monday.setHours(0,0,0,0);
    let hoy=0,sem=0,mes=0,fin=0;
    ps.forEach(p=>{const d=new Date(dateOf(p)),v=Number(p.pago_calculated||0);if(dateOf(p)===today())hoy+=v;if(!Number.isNaN(d.getTime())&&d>=monday)sem+=v;if(!Number.isNaN(d.getTime())&&d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear())mes+=v;if(/final/i.test(p.estado||''))fin++});
    if($('statHoy'))$('statHoy').textContent=money(hoy);if($('statSemana'))$('statSemana').textContent=money(sem);if($('statMes'))$('statMes').textContent=money(mes);if($('statActividades'))$('statActividades').textContent=fin;
    if(tbody){tbody.innerHTML=ps.length?ps.map(p=>{const op=ops.find(x=>String(x.id)===String(p.id_operacion));const lo=lots.find(x=>String(x.id)===String(p.id_lote));return `<tr><td>${esc(p.id)}</td><td>${esc(dateOf(p))}</td><td>${esc(op?.nombre_operacion||p.id_operacion)}</td><td>${esc(lo?.id||p.id_lote)}</td><td>${esc(p.cantidad_realizada)}</td><td>${money(p.pago_calculated)}</td><td>${esc(p.estado)}</td><td><button type="button" data-edit-prod="${esc(p.id)}">Editar</button></td></tr>`}).join(''):'<tr><td colspan="8">No tienes producción registrada.</td></tr>';
      tbody.querySelectorAll('[data-edit-prod]').forEach(b=>b.onclick=()=>{const p=ps.find(x=>String(x.id)===String(b.dataset.editProd));if(!p)return;$('empleadoProduccionId').value=p.id;$('empleadoOperacion').value=p.id_operacion;$('empleadoLote').value=p.id_lote;$('empleadoCantidad').value=p.cantidad_realizada??0;$('empleadoRechazada').value=p.cantidad_rechazada??0;$('empleadoFechaInicio').value=dateOf(p);$('empleadoFechaFin').value=String(p.fecha_fin||'').slice(0,10);$('empleadoEstado').value=p.estado||'En proceso';window.scrollTo({top:0,behavior:'smooth'})});
    }
  }
  async function syncRendimiento(p,oldProduction=null){
    const rs=arr(await api('/rendimiento')),ops=arr(await api('/operacion'));const op=ops.find(x=>String(x.id)===String(p.id_operacion));
    const existing=oldProduction?rs.find(r=>String(r.id_produccion||'')===String(p.id)):null;
    const r={...(existing||{}),id:existing?.id||nextId(rs,''),id_produccion:p.id,fecha_hora:(p.fecha_inicio||today())+' 00:00:00',cantidad_realizada:Number(p.cantidad_realizada||0),hora_inicio:'00:00:00',hora_fin:'00:00:00',descripcion:'Rendimiento generado automáticamente desde producción',cantidad_rechazada:Number(p.cantidad_rechazada||0),id_maquina:op?.id_maquina||null,id_operario:p.id_operario};
    await api('/rendimiento'+(existing?'/'+existing.id:''),{method:existing?'PUT':'POST',body:JSON.stringify(r)});return r;
  }

  /* ---------- Empleado asistencia ---------- */
  async function employeeAttendance(){const e=await employee();if(!e)return;const list=arr(await api('/tiempo?id_operario='+encodeURIComponent(e.id)));const tbody=$('historialAsistencia');if(tbody)tbody.innerHTML=list.length?list.sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))).map(x=>`<tr><td>${esc(x.fecha)}</td><td>${esc(x.hora_entrada||'-')}</td><td>${esc(x.inicio_descanso||'-')}</td><td>${esc(x.fin_descanso||'-')}</td><td>${esc(x.hora_salida||'-')}</td><td>${esc(x.estado||'-')}</td></tr>`).join(''):'<tr><td colspan="6">No hay asistencias registradas.</td></tr>';async function move(field){let todayRec=list.find(x=>String(x.fecha)===today());if(!todayRec){todayRec={id:nextId(list,'T-'),id_operario:e.id,empleado:e.id,fecha:today(),hora_entrada:null,inicio_descanso:null,fin_descanso:null,hora_salida:null,estado:'En jornada'};await api('/tiempo',{method:'POST',body:JSON.stringify(todayRec)})}todayRec[field]=new Date().toTimeString().slice(0,5);if(field==='hora_salida')todayRec.estado='Completado';else if(field==='hora_entrada')todayRec.estado='En jornada';else todayRec.estado='En descanso';await api('/tiempo/'+encodeURIComponent(todayRec.id),{method:'PUT',body:JSON.stringify(todayRec)});await employeeAttendance()}return {move}}
  async function bindAttendance(){const x=await employeeAttendance();[['botonEntrada','hora_entrada'],['botonDescansoInicio','inicio_descanso'],['botonDescansoFin','fin_descanso'],['botonSalida','hora_salida']].forEach(([id,f])=>{const b=$(id);if(b&&!b.dataset.v3){b.dataset.v3='1';b.onclick=async ev=>{ev.preventDefault();const z=await employeeAttendance();await z.move(f)}}})}

  /* ---------- logout ---------- */
  function logoutV3(){['usuario','empleado','operario','token'].forEach(k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)});location.href=location.pathname.includes('/empleado/')?'../html/index.html':'index.html'}

  window.inicializarTablaGenerica=genericPage;
  document.addEventListener('DOMContentLoaded',async()=>{
    try{
      const l=$('logout');if(l&&!l.dataset.v3){l.dataset.v3='1';l.onclick=e=>{e.preventDefault();logoutV3()}}
      if(document.body.dataset.collection) await genericPage();
      if(document.body.dataset.special) await specialPage();
      const p=location.pathname;
      if(p.includes('/empleado/tareas')) await employeeTasks();
      if(p.includes('/empleado/produccion')) await employeeProduction();
      if(p.includes('/empleado/asistencia')) await bindAttendance();
    }catch(e){console.error('NOVARO V3',e)}
  });
})();

/* NOVARO'S V4 - reporte de fallas y rendimiento editable */
(function(){
  const API=(typeof API_URL==='string'?API_URL:'http://localhost:3000');
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  async function api(path,opts={}){const r=await fetch(API+path,{headers:{'Content-Type':'application/json'},...opts});if(!r.ok)throw new Error(`${opts.method||'GET'} ${path}: ${r.status}`);return r.status===204?null:r.json()}
  async function emp(){
    let raw=null;try{raw=JSON.parse(localStorage.getItem('empleado')||sessionStorage.getItem('empleado')||'null')}catch{}
    const [ps,os]=await Promise.all([api('/personas'),api('/operario')]);
    if(raw?.id&&String(raw.id).startsWith('OP-'))return os.find(x=>String(x.id)===String(raw.id))||raw;
    const p=ps.find(x=>String(x.id)===String(raw?.id)||String(x.nombre_usuario)===String(localStorage.getItem('usuario')||sessionStorage.getItem('usuario'))||String(x.correo)===String(localStorage.getItem('usuario')||sessionStorage.getItem('usuario')));
    return p?os.find(x=>String(x.documento)===String(p.id)):null;
  }
  async function fallas(){
    // Usa la misma identificación de empleado que el resto del módulo.
    // El login guarda la persona como JSON en localStorage/sessionStorage,
    // por lo que no debemos compararla directamente como texto.
    let e=null;
    try{
      if(typeof obtenerEmpleadoActual==='function') e=await obtenerEmpleadoActual();
    }catch(err){console.warn('No se pudo obtener el empleado desde main.js:',err)}
    if(!e) e=await emp();
    const root=$('reporteFallasApp');if(!root)return;
    if(!e){root.innerHTML='<section class="panel"><h1>Reporte de Fallas de Máquina</h1><p>No se pudo identificar el empleado que inició sesión. Cierra sesión e inicia nuevamente.</p></section>';return;}
    const [ms,rs]=await Promise.all([api('/maquina'),api('/reporte_maquinaria')]);
    const own=rs.filter(r=>String(r.id_operario||'')===String(e.id)||String(r.reportado_por||'')===String(e.id));
    root.innerHTML=`<section class="panel"><h1>Reporte de Fallas de Máquina</h1><p>Reporta cualquier novedad y queda guardada en <code>reporte_maquinaria</code>.</p><form id="fallaForm"><input type="hidden" name="id"><div class="grid"><div class="campo"><label>Máquina</label><select name="id_maquina" required><option value="">Seleccione una máquina</option>${ms.map(m=>`<option value="${esc(m.id)}">${esc(m.codigo_maquina)} - ${esc(m.tipo_maquina||'')}</option>`).join('')}</select></div><div class="campo"><label>Descripción de la falla</label><textarea name="descripcion" required></textarea></div><div class="campo"><label>Observaciones</label><textarea name="observaciones"></textarea></div></div><button>Enviar reporte</button><button type="button" id="limpiarFalla">Nuevo</button></form></section><section class="panel"><h2>Mis reportes</h2><table><thead><tr><th>Máquina</th><th>Descripción</th><th>Observaciones</th></tr></thead><tbody>${own.map(r=>{const m=ms.find(x=>String(x.id)===String(r.id_maquina));return `<tr><td>${esc(m?.codigo_maquina||r.nombre_maquina||r.id_maquina)}</td><td>${esc(r.descripcion)}</td><td>${esc(r.observaciones)}</td></tr>`}).join('')||'<tr><td colspan="3">No tienes reportes.</td></tr>'}</tbody></table></section>`;
    $('limpiarFalla').onclick=()=>$('fallaForm').reset();
    $('fallaForm').onsubmit=async ev=>{ev.preventDefault();const o=Object.fromEntries(new FormData(ev.target));const m=ms.find(x=>String(x.id)===String(o.id_maquina));o.id=o.id||('RF-'+String(rs.length+1).padStart(3,'0'));o.nombre_maquina=m?.tipo_maquina||m?.codigo_maquina||'';o.id_operario=e.id;await api('/reporte_maquinaria',{method:'POST',body:JSON.stringify(o)});location.reload()};
  }
  async function rendimiento(){
    const rows=await api('/rendimiento');
    const ms=await api('/maquina');
    const os=await api('/operario');
    const root=$('rendimientoApp');if(!root)return;
    root.innerHTML=`<div class="panel"><h1>Rendimiento</h1><p>El rendimiento se genera automáticamente desde el programa. El administrador solamente puede editar los registros.</p><form id="rendForm"><input type="hidden" name="id"><div class="grid"><div class="campo"><label>Fecha y hora</label><input type="datetime-local" name="fecha_hora"></div><div class="campo"><label>Operario</label><select name="id_operario"><option value="">Seleccione...</option>${os.map(o=>`<option value="${esc(o.id)}">${esc(o.nombres+' '+o.apellidos)}</option>`).join('')}</select></div><div class="campo"><label>Máquina</label><select name="id_maquina"><option value="">Seleccione...</option>${ms.map(m=>`<option value="${esc(m.id)}">${esc(m.codigo_maquina)}</option>`).join('')}</select></div><div class="campo"><label>Cantidad realizada</label><input type="number" name="cantidad_realizada" min="0"></div><div class="campo"><label>Cantidad rechazada</label><input type="number" name="cantidad_rechazada" min="0"></div><div class="campo"><label>Hora inicio</label><input type="time" name="hora_inicio"></div><div class="campo"><label>Hora fin</label><input type="time" name="hora_fin"></div><div class="campo"><label>Descripción</label><textarea name="descripcion"></textarea></div></div><button>Guardar cambios</button></form></div><div class="panel"><div style="overflow:auto"><table><thead><tr><th>ID</th><th>Fecha/hora</th><th>Operario</th><th>Máquina</th><th>Cantidad</th><th>Rechazadas</th><th>Inicio</th><th>Fin</th><th>Descripción</th><th>Acción</th></tr></thead><tbody>${rows.map((r,i)=>{const o=os.find(x=>String(x.id)===String(r.id_operario));const m=ms.find(x=>String(x.id)===String(r.id_maquina));return `<tr><td>${esc(r.id)}</td><td>${esc(r.fecha_hora)}</td><td>${esc(o?o.nombres+' '+o.apellidos:r.id_operario)}</td><td>${esc(m?.codigo_maquina||r.id_maquina)}</td><td>${esc(r.cantidad_realizada)}</td><td>${esc(r.cantidad_rechazada)}</td><td>${esc(r.hora_inicio)}</td><td>${esc(r.hora_fin)}</td><td>${esc(r.descripcion)}</td><td><button type="button" data-edit-r="${i}">Editar</button></td></tr>`}).join('')}</tbody></table></div></div>`;
    const form=$('rendForm');
    root.querySelectorAll('[data-edit-r]').forEach(b=>b.onclick=()=>{const r=rows[+b.dataset.editR];form.elements.id.value=r.id;form.elements.fecha_hora.value=String(r.fecha_hora||'').replace(' ','T').slice(0,16);form.elements.id_operario.value=r.id_operario??'';form.elements.id_maquina.value=r.id_maquina??'';form.elements.cantidad_realizada.value=r.cantidad_realizada??0;form.elements.cantidad_rechazada.value=r.cantidad_rechazada??0;form.elements.hora_inicio.value=r.hora_inicio??'';form.elements.hora_fin.value=r.hora_fin??'';form.elements.descripcion.value=r.descripcion??'';window.scrollTo({top:0,behavior:'smooth'})});
    form.onsubmit=async ev=>{ev.preventDefault();const id=form.elements.id.value;if(!id)return alert('Selecciona un rendimiento para editar.');const o=Object.fromEntries(new FormData(form));o.fecha_hora=(o.fecha_hora||'').replace('T',' ');o.cantidad_realizada=Number(o.cantidad_realizada||0);o.cantidad_rechazada=Number(o.cantidad_rechazada||0);await api('/rendimiento/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify(o)});location.reload()};
  }
  document.addEventListener('DOMContentLoaded',async()=>{try{if(document.getElementById('reporteFallasApp'))await fallas();if(document.getElementById('rendimientoApp'))await rendimiento()}catch(e){console.error('NOVARO V4',e)}});
})();


/* ===== V3/V4 integracion: todo centralizado en main.js ===== */
/* NOVARO'S V3 - capa final de administracion y empleado */
(function(){
  const API = (typeof API_URL === 'string' ? API_URL : 'http://localhost:3000');
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>'"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  async function api(path, opts={}){
    const r=await fetch(API+path,{headers:{'Content-Type':'application/json',...(opts.headers||{})},...opts});
    if(!r.ok){let t='';try{t=await r.text()}catch{};throw new Error(`${opts.method||'GET'} ${path}: ${r.status} ${t}`)}
    return r.status===204?null:r.json();
  }
  const today=()=>new Date().toISOString().slice(0,10);
  const arr=v=>Array.isArray(v)?v:[];
  const byId=(a,id)=>a.find(x=>String(x.id)===String(id));
  const nextId=(items,prefix)=>{
    let n=items.reduce((m,x)=>{const z=String(x.id||'').match(/(\d+)$/);return Math.max(m,z?Number(z[1]):0)},0)+1;
    return `${prefix}${String(n).padStart(3,'0')}`;
  };
  async function ensureOperarios(){
    const [personas,roles,ops]=await Promise.all([api('/personas'),api('/rol'),api('/operario')]);
    const roleOperario=roles.find(r=>/empleado|operario|trabajador/i.test(r.descripcion||''));
    const current=arr(ops); let changed=false;
    for(const p of arr(personas)){
      const isEmployee=roleOperario ? String(p.id_rol)===String(roleOperario.id) : String(p.id)!=='1010000001' && String(p.id)!=='1010000002';
      if(!isEmployee) continue;
      if(!current.some(o=>String(o.documento)===String(p.id))){
        const o={id:nextId(current,'OP-'),nombres:p.nombres||'',apellidos:p.apellidos||'',estado:p.estado||'Activo',telefono:p.telefono||'',fecha_ingreso:today(),fecha_salida:null,documento:String(p.id)};
        await api('/operario',{method:'POST',body:JSON.stringify(o)}); current.push(o); changed=true;
      }
    }
    return current;
  }
  async function employee(){
    let raw=null; try{raw=JSON.parse(localStorage.getItem('empleado')||sessionStorage.getItem('empleado')||'null')}catch{}
    if(raw && raw.id && String(raw.id).startsWith('OP-')) return raw;
    if(raw && raw.id){const ops=await api('/operario');const o=ops.find(x=>String(x.documento)===String(raw.id));if(o)return o;}
    const usuario=localStorage.getItem('usuario')||sessionStorage.getItem('usuario');
    const [ps,ops]=await Promise.all([api('/personas'),api('/operario')]);
    const p=ps.find(x=>String(x.nombre_usuario)===String(usuario)||String(x.gmail)===String(usuario)||String(x.correo)===String(usuario)||String(x.id)===String(usuario));
    return p?ops.find(x=>String(x.documento)===String(p.id))||null:null;
  }

  /* ---------- ADMIN: selects dinamicos ---------- */
  async function fillSelect(id, items, label){
    const s=$(id); if(!s)return;
    const old=s.value; s.innerHTML='<option value="">Seleccione...</option>';
    for(const x of items){const o=document.createElement('option');o.value=x.id;o.textContent=typeof label==='function'?label(x):label?x[label]:x.id;s.appendChild(o)}
    if([...s.options].some(o=>String(o.value)===String(old)))s.value=old;
  }
  async function adminData(){
    const names=['personas','operario','lote_produccion','operacion','maquina','modulo','referencia_pantalon','empresa_contratante','rol','tipo_documento'];
    const out={}; await Promise.all(names.map(async n=>out[n]=arr(await api('/'+n)))); return out;
  }

  /* ---------- CRUD generico para 21 tablas ---------- */
  const schemas={
    personas:['id','nombres','apellidos','estado','telefono','genero','id_rol','gmail','nombre_usuario','contrasena','id_tipo_documento','correo'],
    operario:['id','nombres','apellidos','estado','telefono','fecha_ingreso','fecha_salida','documento'],
    horarios:['id','id_operario','empleado_id','dia','es_libre','hora_inicio','hora_fin'],
    tiempo:['id','id_operario','empleado','fecha','hora_entrada','inicio_descanso','fin_descanso','hora_salida','estado'],
    dias_libres:['id','id_operario','tipo','fecha','motivo','estado'],
    produccion:['id','fecha_inicio','fecha_fin','cantidad_realizada','cantidad_rechazada','estado','pago_calculated','id_lote','id_operario','id_operacion'],
    tareas:['id','id_operario','titulo','descripcion','estado','fecha_asignacion','fecha_limite','id_operacion','id_lote','cantidad_planificada','fecha_inicio','fecha_finalizacion','id_produccion'],
    control_calidad:['id','fecha_revision','cantidad_revisada','cantidad_rechazada','observaciones','id_lote','id_operacion'],
    defecto:['id','nombre_defecto','descripcion','tipo_defecto','arreglo','id_control','id_lote','id_supervisor'],
    empresa_contratante:['id','nombre_empresa','nit','telefono','correo'],
    lote_produccion:['id','fecha_recepcion','fecha_entrega','cantidad_prendas','estado_lote','observaciones','id_referencia','id_empresa','id_supervisor'],
    referencia_pantalon:['id','codigo_referencia','nombre_referencia','descripcion','observaciones'],
    maquina:['id','codigo_maquina','tipo_maquina','estado','condiciones','id_modulo'],
    modulo:['id','codigo_maquina','nombre_modulo','descripcion','id_supervisor'],
    operacion:['id','nombre_operacion','descripcion','precio','id_maquina'],
    pagos:['id','cantidad','estado','metodo','rendimiento','id_operario'],
    rol:['id','descripcion'],
    tipo_documento:['id','nombre_tipo','descripcion'],
    recepcion:['id','id_personas','telefonos','nit','cantidad','observaciones','id_empresa'],
    rendimiento:['id','fecha_hora','cantidad_realizada','hora_inicio','hora_fin','descripcion','cantidad_rechazada','id_maquina','id_operario'],
    reporte_maquinaria:['id','id_maquina','descripcion','observaciones','nombre_maquina']
  };
  const relationLabels={id_operario:x=>{const o=window.__adm?.operario?.find(a=>String(a.id)===String(x.id));return o?`${o.nombres} ${o.apellidos} (${o.id})`:x.id},empleado_id:x=>x.id,id_lote:x=>{const l=window.__adm?.lote_produccion?.find(a=>String(a.id)===String(x.id));return l?`${l.id} - ${l.estado_lote||''}`:x.id},id_operacion:x=>{const o=window.__adm?.operacion?.find(a=>String(a.id)===String(x.id));return o?`${o.id} - ${o.nombre_operacion}`:x.id},id_maquina:x=>{const m=window.__adm?.maquina?.find(a=>String(a.id)===String(x.id));return m?`${m.id} - ${m.codigo_maquina}`:x.id},id_modulo:x=>{const m=window.__adm?.modulo?.find(a=>String(a.id)===String(x.id));return m?`${m.id} - ${m.nombre_modulo}`:x.id},id_referencia:x=>{const r=window.__adm?.referencia_pantalon?.find(a=>String(a.id)===String(x.id));return r?`${r.id} - ${r.codigo_referencia}`:x.id},id_empresa:x=>{const e=window.__adm?.empresa_contratante?.find(a=>String(a.id)===String(x.id));return e?`${e.id} - ${e.nombre_empresa}`:x.id},id_rol:x=>{const r=window.__adm?.rol?.find(a=>String(a.id)===String(x.id));return r?`${r.id} - ${r.descripcion}`:x.id},id_tipo_documento:x=>{const r=window.__adm?.tipo_documento?.find(a=>String(a.id)===String(x.id));return r?`${r.id} - ${r.nombre_tipo}`:x.id},id_personas:x=>{const p=window.__adm?.personas?.find(a=>String(a.id)===String(x.id));return p?`${p.nombres} ${p.apellidos}`:x.id}};
  function inputFor(k,v){
    if(k==='id') return `<input name="${k}" value="${esc(v)}" ${v?'readonly':''}>`;
    if(k.includes('fecha')||k==='fecha'||k==='fecha_hora') return `<input type="${k==='fecha_hora'?'datetime-local':'date'}" name="${k}" value="${esc(v||'').replace(' ','T')}">`;
    if(k.startsWith('hora_')||k.includes('descanso')||k==='hora_inicio'||k==='hora_fin') return `<input type="time" name="${k}" value="${esc(v||'')}">`;
    if(k==='es_libre') return `<select name="${k}"><option value="false" ${v===false?'selected':''}>No</option><option value="true" ${v===true?'selected':''}>Sí</option></select>`;
    const rel=relationLabels[k]; if(rel && window.__adm){let items=[];const map={id_operario:'operario',empleado_id:'operario',id_lote:'lote_produccion',id_operacion:'operacion',id_maquina:'maquina',id_modulo:'modulo',id_referencia:'referencia_pantalon',id_empresa:'empresa_contratante',id_rol:'rol',id_tipo_documento:'tipo_documento',id_personas:'personas'};items=window.__adm[map[k]]||[];return `<select name="${k}"><option value="">Seleccione...</option>${items.map(x=>`<option value="${esc(x.id)}" ${String(x.id)===String(v)?'selected':''}>${esc(rel(x))}</option>`).join('')}</select>`}
    if(k==='estado'||k==='estado_lote'||k==='tipo_defecto'||k==='metodo') return `<input name="${k}" value="${esc(v)}">`;
    if(typeof v==='number'||/cantidad|precio|rendimiento/i.test(k)) return `<input type="number" step="any" name="${k}" value="${esc(v??'')}">`;
    return `<input name="${k}" value="${esc(v??'')}">`;
  }
  async function genericPage(){
    const col=document.body.dataset.collection; if(!col||!schemas[col])return;
    window.__adm=await adminData(); if(col==='operario') await ensureOperarios().then(async()=>window.__adm.operario=await api('/operario'));
    const data=arr(await api('/'+col)); const root=$('crudApp'); if(!root)return;
    root.innerHTML=`<div class="panel"><h1>${esc(document.title.replace(' | NOVARO\'S',''))}</h1><p>Los datos se guardan directamente en <code>novaro's.json</code> mediante JSON Server.</p><form id="crudForm"><div id="crudFields"></div><button>Guardar</button> <button type="button" id="crudCancel">Limpiar</button></form></div><div class="panel"><h2>Registros</h2><div style="overflow:auto"><table><thead><tr>${schemas[col].map(k=>`<th>${esc(k)}</th>`).join('')}<th>Acciones</th></tr></thead><tbody id="crudBody"></tbody></table></div></div>`;
    const fields=$('crudFields'); const renderForm=o=>fields.innerHTML=schemas[col].map(k=>`<div class="campo"><label>${esc(k)}</label>${inputFor(k,o?.[k])}</div>`).join(''); renderForm({});
    const body=$('crudBody'); const render=()=>{body.innerHTML=data.map((o,i)=>`<tr>${schemas[col].map(k=>`<td>${esc(o[k]??'')}</td>`).join('')}<td><button type="button" data-edit="${i}">Editar</button> <button type="button" data-del="${i}">Eliminar</button></td></tr>`).join('')||`<tr><td colspan="${schemas[col].length+1}">Sin registros</td></tr>`};render();
    $('crudCancel').onclick=()=>renderForm({});
    $('crudForm').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target),o={};for(const k of schemas[col]){let v=fd.get(k);if(v===''||v===null) v=null;if(k==='es_libre')v=v==='true';else if(['cantidad_prendas','cantidad_revisada','cantidad_rechazada','cantidad_realizada','cantidad','precio','rendimiento','cantidad_planificada'].includes(k)&&v!==null)v=Number(v);o[k]=v}const existing=data.find(x=>String(x.id)===String(o.id));if(existing) await api(`/${col}/${encodeURIComponent(existing.id)}`,{method:'PUT',body:JSON.stringify(o)});else await api('/'+col,{method:'POST',body:JSON.stringify(o)});location.reload()};
    body.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const i=Number(b.dataset.edit??-1);if(b.dataset.edit!==undefined){renderForm(data[i]);window.scrollTo({top:0,behavior:'smooth'})}else if(b.dataset.del!==undefined){if(confirm('¿Eliminar este registro?')){await api(`/${col}/${encodeURIComponent(data[i].id)}`,{method:'DELETE'});location.reload()}}};
  }

  /* ---------- Formularios especiales ---------- */
  async function specialPage(){
    const type=document.body.dataset.special; if(!type)return;
    window.__adm=await adminData(); if(window.__adm.personas) await ensureOperarios().then(async()=>window.__adm.operario=await api('/operario'));
    const root=$('specialApp'); if(!root)return;
    if(type==='control_calidad') return qcPage(root);
    if(type==='modulo') return modulePage(root);
    if(type==='config') return configPage(root);
    if(type==='tarea') return taskPage(root);
    if(type==='lote') return simpleSpecial(root,'lote_produccion');
    if(type==='referencia') return simpleSpecial(root,'referencia_pantalon');
    if(type==='maquina') return simpleSpecial(root,'maquina');
    if(type==='operacion') return simpleSpecial(root,'operacion');
    if(type==='pagos') return simpleSpecial(root,'pagos');
    if(type==='recepcion') return simpleSpecial(root,'recepcion');
  }
  function wrap(title,form,table=''){return `<div class="panel"><h1>${title}</h1>${form}</div>${table?`<div class="panel">${table}</div>`:''}`}
  async function simpleSpecial(root,col){
    const data=arr(await api('/'+col)); const fields=schemas[col]; root.innerHTML=wrap(document.title,`<form id="specialForm"><div class="grid">${fields.map(k=>`<div class="campo"><label>${esc(k)}</label>${inputFor(k,'')}</div>`).join('')}</div><button>Guardar</button></form>`,`<h2>Registros</h2><div style="overflow:auto"><table><thead><tr>${fields.map(k=>`<th>${esc(k)}</th>`).join('')}<th>Editar</th></tr></thead><tbody>${data.map((o,i)=>`<tr>${fields.map(k=>`<td>${esc(o[k]??'')}</td>`).join('')}<td><button data-i="${i}">Editar</button></td></tr>`).join('')}</tbody></table></div>`);
    $('specialForm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target).entries());for(const k of ['cantidad_prendas','cantidad','precio','rendimiento','id_lote','id_maquina','id_modulo','id_referencia'])if(o[k]!==undefined&&o[k]!==''&&/^\d+$/.test(o[k]))o[k]=Number(o[k]);if(!o.id)o.id=nextId(data,col==='pagos'?'P-':'');await api('/'+col,{method:'POST',body:JSON.stringify(o)});location.reload()};
  }
  async function qcPage(root){
    const qc=arr(await api('/control_calidad')), defects=arr(await api('/defecto'));
    root.innerHTML=wrap('Control de Calidad + Defecto',`<form id="qcForm"><input type="hidden" name="qc_id"><input type="hidden" name="def_id"><div class="grid"><div class="campo"><label>Fecha revisión</label><input type="date" name="fecha_revision" value="${today()}"></div><div class="campo"><label>Cantidad revisada</label><input type="number" name="cantidad_revisada" required></div><div class="campo"><label>Cantidad rechazada</label><input type="number" name="cantidad_rechazada" required></div><div class="campo"><label>Lote</label>${inputFor('id_lote','')}</div><div class="campo"><label>Operación</label>${inputFor('id_operacion','')}</div><div class="campo"><label>Observaciones</label><textarea name="observaciones"></textarea></div><hr><div class="campo"><label>Nombre defecto</label><input name="nombre_defecto"></div><div class="campo"><label>Descripción defecto</label><textarea name="descripcion"></textarea></div><div class="campo"><label>Tipo defecto</label><input name="tipo_defecto"></div><div class="campo"><label>Arreglo</label><textarea name="arreglo"></textarea></div></div><button>Guardar control y defecto</button> <button type="button" id="qcNew">Nuevo</button></form>`,`<h2>Controles registrados</h2><table><thead><tr><th>ID</th><th>Fecha</th><th>Revisadas</th><th>Rechazadas</th><th>Lote</th><th>Defecto</th><th>Editar</th></tr></thead><tbody>${qc.map((x,i)=>{const d=defects.find(z=>String(z.id_control)===String(x.id));return `<tr><td>${esc(x.id)}</td><td>${esc(x.fecha_revision)}</td><td>${esc(x.cantidad_revisada)}</td><td>${esc(x.cantidad_rechazada)}</td><td>${esc(x.id_lote)}</td><td>${esc(d?.nombre_defecto||'—')}</td><td><button data-i="${i}">Editar</button></td></tr>`}).join('')}</tbody></table>`);
    const form=$('qcForm');const fill=(x,d)=>{for(const k of ['qc_id','fecha_revision','cantidad_revisada','cantidad_rechazada','id_lote','id_operacion','observaciones']){const el=form.elements[k];if(el)el.value=k==='qc_id'?(x?.id||''):(x?.[k]??'')}for(const k of ['def_id','nombre_defecto','descripcion','tipo_defecto','arreglo']){const el=form.elements[k];if(el)el.value=k==='def_id'?(d?.id||''):(d?.[k]??'')}};fill(null,null);
    form.onsubmit=async e=>{e.preventDefault();const f=new FormData(form),x={id:f.get('qc_id')||nextId(qc,''),fecha_revision:f.get('fecha_revision'),cantidad_revisada:Number(f.get('cantidad_revisada')||0),cantidad_rechazada:Number(f.get('cantidad_rechazada')||0),observaciones:f.get('observaciones'),id_lote:Number(f.get('id_lote')),id_operacion:Number(f.get('id_operacion'))};const old=qc.find(z=>String(z.id)===String(f.get('qc_id')));await api('/control_calidad'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(x)});const d0=defects.find(z=>String(z.id_control)===String(x.id));const d={id:f.get('def_id')||nextId(defects,''),nombre_defecto:f.get('nombre_defecto'),descripcion:f.get('descripcion'),tipo_defecto:f.get('tipo_defecto'),arreglo:f.get('arreglo'),id_control:Number(x.id),id_lote:x.id_lote,id_supervisor:'1010000002'};if(d.nombre_defecto||d.descripcion){await api('/defecto'+(d0?'/'+d0.id:''),{method:d0?'PUT':'POST',body:JSON.stringify(d)})}location.reload()};
    $('qcNew').onclick=()=>fill(null,null);root.querySelectorAll('tbody button').forEach(b=>b.onclick=()=>{const x=qc[Number(b.dataset.i)],d=defects.find(z=>String(z.id_control)===String(x.id));fill(x,d);window.scrollTo({top:0,behavior:'smooth'})});
  }
  async function modulePage(root){
    const mods=arr(await api('/modulo')), machines=arr(await api('/maquina'));
    root.innerHTML=wrap('Módulo + Máquina',`<form id="modForm"><input type="hidden" name="module_id"><input type="hidden" name="machine_id"><div class="grid"><div class="campo"><label>Código del módulo</label><input name="codigo_maquina" required></div><div class="campo"><label>Nombre módulo</label><input name="nombre_modulo" required></div><div class="campo"><label>Descripción</label><textarea name="descripcion"></textarea></div><div class="campo"><label>Supervisor</label>${inputFor('id_supervisor','')}</div><h3>Máquina asociada (se guarda junto al módulo)</h3><div class="campo"><label>Código máquina</label><input name="machine_codigo" required></div><div class="campo"><label>Tipo máquina</label><input name="machine_tipo"></div><div class="campo"><label>Estado</label><input name="machine_estado" value="Operativa"></div><div class="campo"><label>Condiciones</label><textarea name="machine_condiciones"></textarea></div></div><button>Guardar módulo + máquina</button></form>`,`<h2>Módulos registrados</h2><table><thead><tr><th>ID</th><th>Módulo</th><th>Máquina</th><th>Estado</th><th>Editar</th></tr></thead><tbody>${mods.map((m,i)=>{const ma=machines.find(x=>String(x.id_modulo)===String(m.id));return `<tr><td>${esc(m.id)}</td><td>${esc(m.nombre_modulo)}</td><td>${esc(ma?.codigo_maquina||'')}</td><td>${esc(ma?.estado||'')}</td><td><button data-i="${i}">Editar</button></td></tr>`}).join('')}</tbody></table>`);
    const form=$('modForm');const fill=(m,ma)=>{for(const k of ['module_id','codigo_maquina','nombre_modulo','descripcion','id_supervisor'])form.elements[k].value=m?.[k]??'';for(const k of ['machine_id','machine_codigo','machine_tipo','machine_estado','machine_condiciones'])form.elements[k].value=k==='machine_id'?(ma?.id||''):(k==='machine_codigo'?(ma?.codigo_maquina||''):(k==='machine_tipo'?(ma?.tipo_maquina||''):(k==='machine_estado'?(ma?.estado||''):(ma?.condiciones||''))))};fill();
    form.onsubmit=async e=>{e.preventDefault();const f=new FormData(form),mid=f.get('module_id')||nextId(mods,''),m={id:mid,codigo_maquina:f.get('codigo_maquina'),nombre_modulo:f.get('nombre_modulo'),descripcion:f.get('descripcion'),id_supervisor:f.get('id_supervisor')};const old=mods.find(x=>String(x.id)===String(mid));await api('/modulo'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(m)});const ma={id:f.get('machine_id')||nextId(machines,''),codigo_maquina:f.get('machine_codigo'),tipo_maquina:f.get('machine_tipo'),estado:f.get('machine_estado'),condiciones:f.get('machine_condiciones'),id_modulo:mid};const oldm=machines.find(x=>String(x.id)===String(ma.id));await api('/maquina'+(oldm?'/'+oldm.id:''),{method:oldm?'PUT':'POST',body:JSON.stringify(ma)});location.reload()};
    root.querySelectorAll('tbody button').forEach(b=>b.onclick=()=>{const m=mods[Number(b.dataset.i)],ma=machines.find(x=>String(x.id_modulo)===String(m.id));fill(m,ma);window.scrollTo({top:0,behavior:'smooth'})});
  }
  async function configPage(root){
    const roles=arr(await api('/rol')),docs=arr(await api('/tipo_documento'));
    root.innerHTML=wrap('Configuración: Roles y Tipos de Documento',`<div class="grid"><form id="roleForm" class="panel"><h2>Rol</h2><input type="hidden" name="id"><div class="campo"><label>Descripción</label><input name="descripcion" required></div><button>Guardar rol</button></form><form id="docForm" class="panel"><h2>Tipo de documento</h2><input type="hidden" name="id"><div class="campo"><label>Nombre</label><input name="nombre_tipo" required></div><div class="campo"><label>Descripción</label><input name="descripcion"></div><button>Guardar tipo</button></form></div>`,`<h2>Roles</h2><table><thead><tr><th>ID</th><th>Descripción</th><th>Editar</th></tr></thead><tbody>${roles.map((x,i)=>`<tr><td>${esc(x.id)}</td><td>${esc(x.descripcion)}</td><td><button data-r="${i}">Editar</button></td></tr>`).join('')}</tbody></table><h2>Tipos de documento</h2><table><thead><tr><th>ID</th><th>Nombre</th><th>Descripción</th><th>Editar</th></tr></thead><tbody>${docs.map((x,i)=>`<tr><td>${esc(x.id)}</td><td>${esc(x.nombre_tipo)}</td><td>${esc(x.descripcion)}</td><td><button data-d="${i}">Editar</button></td></tr>`).join('')}</tbody></table>`);
    $('roleForm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));const old=roles.find(x=>String(x.id)===String(o.id));if(old)await api('/rol/'+encodeURIComponent(old.id),{method:'PUT',body:JSON.stringify(o)});else{if(!o.id)o.id=nextId(roles,'');await api('/rol',{method:'POST',body:JSON.stringify(o)})}location.reload()};$('docForm').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));const old=docs.find(x=>String(x.id)===String(o.id));if(old)await api('/tipo_documento/'+encodeURIComponent(old.id),{method:'PUT',body:JSON.stringify(o)});else{if(!o.id)o.id='DOC-'+String(docs.length+1).padStart(3,'0');await api('/tipo_documento',{method:'POST',body:JSON.stringify(o)})}location.reload()};root.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const x=roles[+b.dataset.r];$('roleForm').id.value=x.id;$('roleForm').descripcion.value=x.descripcion});root.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const x=docs[+b.dataset.d];$('docForm').id.value=x.id;$('docForm').nombre_tipo.value=x.nombre_tipo;$('docForm').descripcion.value=x.descripcion||''});
  }
  async function taskPage(root){
    const tasks=arr(await api('/tareas')); root.innerHTML=wrap('Gestión de Tareas',`<form id="taskForm"><input type="hidden" name="id"><div class="grid"><div class="campo"><label>Empleado</label>${inputFor('id_operario','')}</div><div class="campo"><label>Título</label><input name="titulo" required></div><div class="campo"><label>Descripción</label><textarea name="descripcion"></textarea></div><div class="campo"><label>Estado</label><input name="estado" value="Pendiente"></div><div class="campo"><label>Fecha asignación</label><input type="date" name="fecha_asignacion" value="${today()}"></div><div class="campo"><label>Fecha límite</label><input type="date" name="fecha_limite"></div><div class="campo"><label>Operación</label>${inputFor('id_operacion','')}</div><div class="campo"><label>Lote</label>${inputFor('id_lote','')}</div><div class="campo"><label>Cantidad planificada</label><input type="number" name="cantidad_planificada" value="0"></div></div><button>Guardar tarea</button></form>`,`<h2>Tareas</h2><table><thead><tr><th>ID</th><th>Empleado</th><th>Título</th><th>Estado</th><th>Operación</th><th>Lote</th><th>Editar</th></tr></thead><tbody>${tasks.map((x,i)=>`<tr><td>${esc(x.id)}</td><td>${esc(x.id_operario)}</td><td>${esc(x.titulo)}</td><td>${esc(x.estado)}</td><td>${esc(x.id_operacion)}</td><td>${esc(x.id_lote)}</td><td><button data-i="${i}">Editar</button></td></tr>`).join('')}</tbody></table>`);const form=$('taskForm');form.onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(form));o.cantidad_planificada=Number(o.cantidad_planificada||0);o.id=o.id||nextId(tasks,'TA-');o.fecha_inicio=o.fecha_inicio||null;o.fecha_finalizacion=o.fecha_finalizacion||null;o.id_produccion=o.id_produccion||null;const old=tasks.find(x=>String(x.id)===String(o.id));await api('/tareas'+(old?'/'+old.id:''),{method:old?'PUT':'POST',body:JSON.stringify(o)});location.reload()};root.querySelectorAll('tbody button').forEach(b=>b.onclick=()=>{const x=tasks[+b.dataset.i];for(const k of Object.keys(x))if(form.elements[k])form.elements[k].value=x[k]??''})}

  /* ---------- Empleado: tareas y produccion ---------- */
  async function employeeTasks(){
    const e=await employee(); if(!e)return; const tasks=arr(await api('/tareas?id_operario='+encodeURIComponent(e.id))); const cols={Pendiente:$('colPendiente'),'En proceso':$('colEnProceso'),'En espera':$('colEnEspera'),Finalizada:$('colFinalizada')};Object.values(cols).forEach(x=>{if(x)x.innerHTML=''})
    for(const t of tasks){let st=/final/i.test(t.estado)?'Finalizada':/proceso/i.test(t.estado)?'En proceso':/espera/i.test(t.estado)?'En espera':'Pendiente';const c=cols[st];if(!c)continue;const d=document.createElement('div');d.className='tarea';d.innerHTML=`<h3>${esc(t.titulo)}</h3><p>${esc(t.descripcion)}</p><small>${esc(t.fecha_limite||'')}</small><div style="margin-top:10px">${st==='Pendiente'?'<button data-start>Empezar</button>':''}${st==='En proceso'?'<button data-finish>Finalizar</button>':''}</div>`;d.querySelector('[data-start]')?.addEventListener('click',()=>changeTask(t,'En proceso'));d.querySelector('[data-finish]')?.addEventListener('click',()=>changeTask(t,'Finalizada'));c.appendChild(d)}
    Object.entries(cols).forEach(([s,c])=>{if(c&&!c.children.length)c.innerHTML=`<p>No hay tareas ${s.toLowerCase()}.</p>`});
  }
  async function syncProductionFromTask(t,status){
    if(status!=='Finalizada')return null; const e=await employee(); if(!e)return; const ps=arr(await api('/produccion')), ops=arr(await api('/operacion')); const op=ops.find(x=>String(x.id)===String(t.id_operacion)); const qty=Number(t.cantidad_planificada||0);const p={id:nextId(ps,'P-'),fecha_inicio:t.fecha_inicio||today(),fecha_fin:today(),cantidad_realizada:qty,cantidad_rechazada:0,estado:'Finalizado',pago_calculated:qty*Number(op?.precio||0),id_lote:t.id_lote,id_operario:e.id,id_operacion:t.id_operacion};await api('/produccion',{method:'POST',body:JSON.stringify(p)});await syncRendimiento(p);return p;
  }
  async function syncRendimiento(p){const rs=arr(await api('/rendimiento'));const ms=arr(await api('/maquina'));const op=arr(await api('/operacion')).find(x=>String(x.id)===String(p.id_operacion));const r={id:nextId(rs,''),fecha_hora:(p.fecha_inicio||today())+' 00:00:00',cantidad_realizada:Number(p.cantidad_realizada||0),hora_inicio:'00:00:00',hora_fin:'00:00:00',descripcion:'Rendimiento generado automáticamente desde producción',cantidad_rechazada:Number(p.cantidad_rechazada||0),id_maquina:op?.id_maquina||null,id_operario:p.id_operario};await api('/rendimiento',{method:'POST',body:JSON.stringify(r)});return r}
  async function changeTask(t,status){const patch={estado:status};if(status==='En proceso')patch.fecha_inicio=t.fecha_inicio||today();if(status==='Finalizada'){patch.fecha_inicio=t.fecha_inicio||today();patch.fecha_finalizacion=t.fecha_finalizacion||today()}const p=await syncProductionFromTask(t,status);if(p)patch.id_produccion=p.id;await api('/tareas/'+encodeURIComponent(t.id),{method:'PUT',body:JSON.stringify({...t,...patch})});await employeeTasks()}

  /* ---------- Empleado asistencia ---------- */
  async function employeeAttendance(){const e=await employee();if(!e)return;const list=arr(await api('/tiempo?id_operario='+encodeURIComponent(e.id)));const tbody=$('historialAsistencia');if(tbody)tbody.innerHTML=list.length?list.sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))).map(x=>`<tr><td>${esc(x.fecha)}</td><td>${esc(x.hora_entrada||'-')}</td><td>${esc(x.inicio_descanso||'-')}</td><td>${esc(x.fin_descanso||'-')}</td><td>${esc(x.hora_salida||'-')}</td><td>${esc(x.estado||'-')}</td></tr>`).join(''):'<tr><td colspan="6">No hay asistencias registradas.</td></tr>';async function move(field){let todayRec=list.find(x=>String(x.fecha)===today());if(!todayRec){todayRec={id:nextId(list,'T-'),id_operario:e.id,empleado:e.id,fecha:today(),hora_entrada:null,inicio_descanso:null,fin_descanso:null,hora_salida:null,estado:'En jornada'};await api('/tiempo',{method:'POST',body:JSON.stringify(todayRec)})}todayRec[field]=new Date().toTimeString().slice(0,5);if(field==='hora_salida')todayRec.estado='Completado';else if(field==='hora_entrada')todayRec.estado='En jornada';else todayRec.estado='En descanso';await api('/tiempo/'+encodeURIComponent(todayRec.id),{method:'PUT',body:JSON.stringify(todayRec)});await employeeAttendance()}return {move}}
  async function bindAttendance(){const x=await employeeAttendance();[['botonEntrada','hora_entrada'],['botonDescansoInicio','inicio_descanso'],['botonDescansoFin','fin_descanso'],['botonSalida','hora_salida']].forEach(([id,f])=>{const b=$(id);if(b&&!b.dataset.v3){b.dataset.v3='1';b.onclick=async ev=>{ev.preventDefault();const z=await employeeAttendance();await z.move(f)}}})}

  /* ---------- logout ---------- */
  function logoutV3(){['usuario','empleado','operario','token'].forEach(k=>{localStorage.removeItem(k);sessionStorage.removeItem(k)});location.href=location.pathname.includes('/empleado/')?'../html/index.html':'index.html'}

  window.inicializarTablaGenerica=genericPage;
  document.addEventListener('DOMContentLoaded',async()=>{
    try{
      const l=$('logout');if(l&&!l.dataset.v3){l.dataset.v3='1';l.onclick=e=>{e.preventDefault();logoutV3()}}
      if(document.body.dataset.collection) await genericPage();
      if(document.body.dataset.special) await specialPage();
      const p=location.pathname;
      if(p.includes('/empleado/tareas')) await employeeTasks();
      if(p.includes('/empleado/produccion')) await employeeProduction();
      if(p.includes('/empleado/asistencia')) await bindAttendance();
    }catch(e){console.error('NOVARO V3',e)}
  });
})();
