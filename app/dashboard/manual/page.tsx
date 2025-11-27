"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FaPlus, FaTrash, FaSave, FaArrowLeft, FaSearch, FaUser, FaExclamationTriangle } from "react-icons/fa";
import Link from "next/link";

const CATALOGO = [
  "Remera", "Pantalón", "Jean", "Ropa Interior", "Medias", 
  "Buzo", "Campera", "Sábanas", "Toallón", "Camisa", "Vestido", "Short"
];

interface Prenda {
  tipo: string;
  cantidad: number;
  noSecar: boolean;
}

interface Alumno {
  _id: string;
  nombre: string;
  email: string;
}

export default function ManualOrderPage() {
  const router = useRouter();
  
  // Estados de Alumno
  const [alumnos, setAlumnos] = useState<Alumno[]>([]);
  const [busquedaAlumno, setBusquedaAlumno] = useState("");
  const [alumnoSeleccionado, setAlumnoSeleccionado] = useState<string>("");

  // Estados del Formulario
  const [prendaSeleccionada, setPrendaSeleccionada] = useState(CATALOGO[0]);
  const [cantidad, setCantidad] = useState(1);
  const [noSecarIndividual, setNoSecarIndividual] = useState(false);
  const [listaPrendas, setListaPrendas] = useState<Prenda[]>([]);
  const [observaciones, setObservaciones] = useState("");
  const [error, setError] = useState("");

  // 1. Cargar lista de alumnos al entrar
  useEffect(() => {
    const cargarAlumnos = async () => {
      try {
        const res = await fetch("/api/usuarios");
        const data = await res.json();
        if (res.ok) setAlumnos(data.alumnos);
      } catch (err) {
        console.error(err);
      }
    };
    cargarAlumnos();
  }, []);

  // --- CÁLCULO DIRECTO (SIN USEEFFECT PARA EVITAR EL ERROR) ---
  const conteoTotal = listaPrendas.reduce((acc, item) => {
    if (item.tipo === "Ropa Interior" || item.tipo === "Medias") return acc;
    return acc + Number(item.cantidad);
  }, 0);

  // --- Lógica de filtrado de alumnos ---
  const alumnosFiltrados = alumnos.filter(a => 
    a.nombre.toLowerCase().includes(busquedaAlumno.toLowerCase()) || 
    a.email.toLowerCase().includes(busquedaAlumno.toLowerCase())
  );

  const agregarPrenda = () => {
    const cantNum = Number(cantidad);
    const sumaSiAgrego = (prendaSeleccionada === "Ropa Interior" || prendaSeleccionada === "Medias") ? 0 : cantNum;
    
    if (conteoTotal + sumaSiAgrego > 30) {
      setError("¡Límite de 30 prendas excedido!");
      return;
    }
    setError("");

    const indice = listaPrendas.findIndex(p => p.tipo === prendaSeleccionada && p.noSecar === noSecarIndividual);
    if (indice !== -1) {
        const nuevaLista = [...listaPrendas];
        nuevaLista[indice].cantidad = Number(nuevaLista[indice].cantidad) + cantNum;
        setListaPrendas(nuevaLista);
    } else {
        setListaPrendas([...listaPrendas, { tipo: prendaSeleccionada, cantidad: cantNum, noSecar: noSecarIndividual }]);
    }
    setCantidad(1); setNoSecarIndividual(false);
  };

  const eliminarPrenda = (index: number) => {
    const nuevaLista = [...listaPrendas];
    nuevaLista.splice(index, 1);
    setListaPrendas(nuevaLista);
  };

  const guardarCanasto = async () => {
    if (!alumnoSeleccionado) {
        setError("⚠️ Debes seleccionar un alumno primero.");
        return;
    }
    if (conteoTotal < 15) {
      setError(`Mínimo 15 prendas. Hay ${conteoTotal}.`);
      return;
    }

    try {
      const res = await fetch("/api/canastos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: alumnoSeleccionado,
          prendas: listaPrendas,
          observaciones: observaciones + " (Cargado por personal)"
        }),
      });

      const data = await res.json();
      if (!res.ok) { setError(data.message); return; }

      alert("¡Pedido manual registrado con éxito!");
      router.push("/dashboard"); 

    } catch (err) {
        setError("Error de conexión.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-orange-600 p-4 flex items-center text-white">
          <Link href="/dashboard" className="mr-4 hover:text-gray-200">
            <FaArrowLeft />
          </Link>
          <h1 className="text-xl font-bold">Carga Manual de Pedido</h1>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded mb-6 text-center font-bold flex items-center justify-center gap-2">
              <FaExclamationTriangle /> {error}
            </div>
          )}

          {/* SELECCIÓN DE ALUMNO */}
          <div className="mb-8 border-b pb-6">
            <h3 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                <FaUser /> 1. Seleccionar Alumno
            </h3>
            
            {!alumnoSeleccionado ? (
                <div>
                    <div className="relative mb-2">
                        <FaSearch className="absolute left-3 top-3 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Buscar por nombre o email..."
                            className="w-full pl-10 p-2 border rounded-md"
                            value={busquedaAlumno}
                            onChange={(e) => setBusquedaAlumno(e.target.value)}
                        />
                    </div>
                    <div className="max-h-40 overflow-y-auto border rounded-md bg-gray-50">
                        {alumnosFiltrados.map(alum => (
                            <div 
                                key={alum._id} 
                                onClick={() => setAlumnoSeleccionado(alum._id)}
                                className="p-2 hover:bg-blue-100 cursor-pointer border-b last:border-0 flex justify-between"
                            >
                                <span className="font-medium text-gray-800">{alum.nombre}</span>
                                <span className="text-sm text-gray-500">{alum.email}</span>
                            </div>
                        ))}
                        {alumnosFiltrados.length === 0 && <p className="p-2 text-gray-500 text-center">No se encontraron alumnos.</p>}
                    </div>
                </div>
            ) : (
                <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex justify-between items-center">
                    <div>
                        <p className="text-sm text-green-800 font-bold">Alumno Seleccionado:</p>
                        <p className="text-lg font-medium text-gray-800">
                            {alumnos.find(a => a._id === alumnoSeleccionado)?.nombre}
                        </p>
                    </div>
                    <button onClick={() => setAlumnoSeleccionado("")} className="text-sm text-red-500 hover:underline font-bold">
                        Cambiar
                    </button>
                </div>
            )}
          </div>

          {/* CARGA DE ROPA */}
          {alumnoSeleccionado && (
            <>
                <div className="bg-blue-50 p-5 rounded-lg mb-8 border border-blue-100">
                    <h3 className="font-bold text-gray-700 mb-3">2. Cargar Ropa</h3>
                    <div className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 w-full">
                            <label className="text-xs text-gray-500 mb-1 block">Prenda</label>
                            <select className="w-full p-2 border rounded-md h-10 bg-white"
                                value={prendaSeleccionada} onChange={(e) => setPrendaSeleccionada(e.target.value)}>
                                {CATALOGO.map((p) => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <div className="w-24">
                            <label className="text-xs text-gray-500 mb-1 block">Cantidad</label>
                            <input type="number" min="1" max="30" className="w-full p-2 border rounded-md h-10"
                                value={cantidad} onChange={(e) => setCantidad(Number(e.target.value))} />
                        </div>
                        <div className="flex items-center gap-2 h-10 pb-1">
                            <input type="checkbox" id="nosecar" className="w-4 h-4"
                                checked={noSecarIndividual} onChange={(e) => setNoSecarIndividual(e.target.checked)} />
                            <label htmlFor="nosecar" className="text-sm text-gray-600 cursor-pointer select-none">No secar</label>
                        </div>
                        <button onClick={agregarPrenda} className="bg-blue-600 text-white h-10 px-6 rounded-md hover:bg-blue-700 shadow"><FaPlus /></button>
                    </div>
                    
                    <div className="mt-4">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progreso</span>
                            <span className={conteoTotal < 15 ? "text-orange-500 font-bold" : "text-green-600 font-bold"}>
                                {conteoTotal} / 30
                            </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div className={`h-2.5 rounded-full transition-all duration-500 ${conteoTotal < 15 ? 'bg-orange-400' : 'bg-green-500'}`} 
                                style={{ width: `${Math.min((conteoTotal / 30) * 100, 100)}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="font-bold text-gray-700 mb-3 border-b pb-2">Lista del Pedido</h3>
                    {listaPrendas.length === 0 ? (
                    <p className="text-gray-400 text-sm italic text-center py-8">Agrega prendas arriba.</p>
                    ) : (
                    <div className="space-y-2">
                        {listaPrendas.map((item, index) => (
                        <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded border">
                            <div className="flex items-center gap-3">
                                <span className="bg-blue-100 text-blue-700 font-bold w-8 h-8 flex items-center justify-center rounded-full text-sm">{item.cantidad}</span>
                                <span className="text-gray-800 font-medium">{item.tipo} {item.noSecar && "🚫"}</span>
                            </div>
                            <button onClick={() => eliminarPrenda(index)} className="text-gray-400 hover:text-red-500 p-2"><FaTrash /></button>
                        </div>
                        ))}
                    </div>
                    )}
                </div>

                <button onClick={guardarCanasto}
                    className={`w-full py-4 rounded-lg font-bold shadow-md flex justify-center items-center gap-2 transition-all ${
                        conteoTotal >= 15 ? "bg-orange-600 text-white hover:bg-orange-700" : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }`} disabled={conteoTotal < 15}>
                    {conteoTotal < 15 ? `Faltan ${15 - conteoTotal} prendas` : <span><FaSave /> Crear Pedido Manual</span>}
                </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}