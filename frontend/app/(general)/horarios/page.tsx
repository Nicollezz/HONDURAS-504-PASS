'use client'

import { useAuthContext } from '@/providers/AuthProvider'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { Horario } from '../../Modelos/Horario'
import { Ruta } from '../../Modelos/Ruta'
import { Destino } from '../../Modelos/Destino'

export default function HorariosPage() {

    const { usuarioSesion, cerrarSesion } = useAuthContext()
    const router = useRouter()

    const [horarios, setHorarios] = useState<Horario[]>([])
    const [rutas, setRutas] = useState<Ruta[]>([])
    const [destinos, setDestinos] = useState<Destino[]>([])

    const [idEditando, setIdEditando] = useState<number | null>(null)
    const [precio, setPrecio] = useState<string>('')
    const [fecha_laboral, setFechaLaboral] = useState<string>('')
    const [id_ruta, setIdRuta] = useState<number>(0)
    const [id_destino, setIdDestino] = useState<number>(0)

    // Obtener horarios
    async function cargarHorarios() {
        try {
            const res = await axios.get(
                'http://localhost:5000/horario'
            )

            setHorarios(res.data)

        } catch (error) {
            console.error(error)
            alert('Ocurrio un error al cargar los horarios')
        }
    }

    // Obtener rutas activas
    async function cargarRutas() {
        try {
            const res = await axios.get(
                'http://localhost:5000/ruta'
            )

            const rutasActivas = res.data.filter(
                (ruta: Ruta) => ruta.ruta_activa === true
            )

            setRutas(rutasActivas)

        } catch (error) {
            console.error(error)
        }
    }

    // Obtener destinos
    async function cargarDestinos() {
        try {
            const res = await axios.get(
                'http://localhost:5000/destinos'
            )

            setDestinos(res.data)

        } catch (error) {
            console.error(error)
        }
    }

    // Validar acceso del administrador
    useEffect(() => {

        if (!usuarioSesion) {
            router.push('/')
            return
        }

        if (usuarioSesion.id_rol_usuario !== 1) {
            alert('Acceso denegado: solo administradores')
            router.push('/inicio')
            return
        }

        cargarHorarios()
        cargarRutas()
        cargarDestinos()

    }, [usuarioSesion, router])

    if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
        return null
    }

    // Limpiar formulario
    function limpiarFormulario() {

        setIdEditando(null)
        setPrecio('')
        setFechaLaboral('')
        setIdRuta(0)
        setIdDestino(0)
    }

    // Crear o actualizar horario
    async function guardarHorario() {

        try {

            if (
                precio.trim() === '' ||
                fecha_laboral === '' ||
                id_ruta === 0 ||
                id_destino === 0
            ) {
                alert('Complete todos los campos obligatorios')
                return
            }

            if (!Number.isFinite(Number(precio)) ||
                Number(precio) <= 0) {
                alert('El precio debe ser mayor que cero')
                return
            }

            const datosHorario = {
                precio: precio,
                fecha_laboral,
                id_ruta,
                id_destino
            }

            if (idEditando !== null) {

                const res = await axios.put(
                    `http://localhost:5000/horario/${idEditando}`,
                    datosHorario
                )

                if (res.status === 200) {

                    alert('Horario actualizado correctamente')

                    limpiarFormulario()
                    cargarHorarios()
                    cargarRutas()
                }

            } else {

                const res = await axios.post(
                    'http://localhost:5000/horario',
                    datosHorario
                )

                if (res.status === 201) {

                    alert('Horario creado correctamente')

                    limpiarFormulario()
                    cargarHorarios()
                    cargarRutas()
                }
            }

        } catch (error) {

            console.error(error)

            if (axios.isAxiosError(error)) {
                alert(
                    error.response?.data?.mensaje ||
                    'Ocurrio un error al guardar el horario'
                )
            } else {
                alert('Ocurrio un error al guardar el horario')
            }
        }
    }

    // Seleccionar horario para editar
    function seleccionarHorario(item: Horario) {

        setIdEditando(item.id_horario)
        setPrecio(String(item.precio))
        setFechaLaboral(item.fecha_laboral)
        setIdRuta(item.id_ruta)
        setIdDestino(item.id_destino)
    }

    // Cancelar horario
    async function cancelarHorario(id: number) {

        const confirmar = confirm(
            'Desea cancelar este horario?'
        )

        if (!confirmar) return

        try {

            const res = await axios.delete(
                `http://localhost:5000/horario/${id}`
            )

            if (res.status === 200) {

                alert('Horario cancelado correctamente')

                limpiarFormulario()
                cargarHorarios()
            }

        } catch (error) {

            console.error(error)

            if (axios.isAxiosError(error)) {
                alert(
                    error.response?.data?.mensaje ||
                    'Ocurrio un error al cancelar el horario'
                )
            } else {
                alert('Ocurrio un error al cancelar el horario')
            }
        }
    }

    // Colores de los estados
    function colorEstado(estado: number) {

        switch (estado) {

            case 1:
                return 'text-blue-700 font-semibold'

            case 2:
                return 'text-orange-700 font-semibold'

            case 3:
                return 'text-red-700 font-semibold'

            case 4:
                return 'text-yellow-700 font-semibold'

            case 5:
                return 'text-green-700 font-semibold'

            default:
                return 'text-black'
        }
    }

    return (

        <div className='min-h-screen bg-white text-black p-6'>

            <div className='max-w-7xl mx-auto'>

                {/* ENCABEZADO */}

                <div className='border-b border-black pb-3 mb-6 flex justify-between items-center'>

                    <h4 className='text-lg font-semibold uppercase tracking-wide'>
                        Gestion de Horarios
                    </h4>

                    <div className='flex gap-3 items-center text-sm'>

                        <Link
                            href='/inicio'
                            className='underline text-black'
                        >
                            Volver a Inicio
                        </Link>

                        <button
                            type='button'
                            onClick={cerrarSesion}
                            className='border border-black bg-black text-white px-3 py-1 text-xs'
                        >
                            Cerrar Sesion
                        </button>

                    </div>
                </div>

                {/* FORMULARIO */}

                <div className='border border-black p-5 mb-8 bg-white'>

                    <h5 className='text-sm font-semibold uppercase tracking-wide border-b border-black pb-2 mb-4'>

                        {idEditando !== null
                            ? 'Editar Horario'
                            : 'Registrar Nuevo Horario'}

                    </h5>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-sm'>

                        {/* PRECIO */}

                        <div>

                            <label className='block mb-1'>
                                Precio (L)
                            </label>

                            <input
                                type='number'
                                min='0.01'
                                step='0.01'
                                placeholder='Ingrese el precio'
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none'
                                value={precio}
                                onChange={(e) => setPrecio(e.target.value)}
                            />

                        </div>

                        {/* FECHA LABORAL */}

                        <div>

                            <label className='block mb-1'>
                                Fecha laboral
                            </label>

                            <input
                                type='date'
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none'
                                value={fecha_laboral}
                                onChange={(e) => setFechaLaboral(e.target.value)}
                            />

                        </div>

                        {/* RUTAS */}

                        <div>

                            <label className='block mb-1'>
                                Ruta
                            </label>

                            <select
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none'
                                value={id_ruta}
                                onChange={(e) => setIdRuta(Number(e.target.value))}
                            >

                                <option value={0}>
                                    Seleccione una ruta
                                </option>

                                {rutas.map((ruta) => (

                                    <option
                                        key={ruta.id_ruta}
                                        value={ruta.id_ruta}
                                    >
                                        {ruta.nombre_ruta}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* DESTINOS */}

                        <div>

                            <label className='block mb-1'>
                                Destino
                            </label>

                            <select
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none'
                                value={id_destino}
                                onChange={(e) => setIdDestino(Number(e.target.value))}
                            >

                                <option value={0}>
                                    Seleccione un destino
                                </option>

                                {destinos.map((destino) => (

                                    <option
                                        key={destino.id_destino}
                                        value={destino.id_destino}
                                    >
                                        {destino.punto_partida} - {destino.punto_llegada}
                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>

                    {idEditando === null && (

                        <p className='text-sm text-neutral-600 mt-4'>
                            Estado inicial del servicio: PENDIENTE
                        </p>

                    )}

                    {/* BOTONES */}

                    <div className='flex gap-3 mt-4'>

                        <button
                            type='button'
                            onClick={guardarHorario}
                            className='bg-black text-white border border-black px-4 py-2 text-sm font-medium'
                        >

                            {idEditando !== null
                                ? 'Actualizar'
                                : 'Guardar'}

                        </button>

                        {idEditando !== null && (

                            <button
                                type='button'
                                onClick={limpiarFormulario}
                                className='bg-white text-black border border-black px-4 py-2 text-sm'
                            >
                                Cancelar
                            </button>

                        )}

                    </div>
                </div>

                {/* TABLA DE HORARIOS */}

                <div className='border border-black overflow-x-auto'>

                    <table className='w-full text-left border-collapse text-sm'>

                        <thead>

                            <tr className='border-b border-black bg-white'>

                                <th className='p-3 border-r border-black'>
                                    ID
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Ruta
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Punto de partida
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Punto de llegada
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Fecha
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Precio
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Estado
                                </th>

                                <th className='p-3'>
                                    Acciones
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {horarios.map((h) => (

                                <tr
                                    key={h.id_horario}
                                    className='border-b border-black last:border-b-0'
                                >

                                    <td className='p-3 border-r border-black'>
                                        {h.id_horario}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {h.ruta?.nombre_ruta || h.id_ruta}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {h.destino?.punto_partida}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {h.destino?.punto_llegada}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {h.fecha_laboral}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        L {Number(h.precio).toFixed(2)}
                                    </td>

                                    <td className='p-3 border-r border-black'>

                                        <span className={colorEstado(h.estado_servicio)}>

                                            {h.estado?.nombre_estado_servicio
                                                || h.estado_servicio}

                                        </span>

                                    </td>

                                    <td className='p-3'>

                                        <div className='flex gap-2'>

                                            {h.estado_servicio === 4 && (

                                                <button
                                                    type='button'
                                                    onClick={() => seleccionarHorario(h)}
                                                    className='border border-black bg-white text-black px-2 py-1 text-xs'
                                                >
                                                    Editar
                                                </button>

                                            )}

                                            {[1, 2, 4].includes(h.estado_servicio) && (

                                                <button
                                                    type='button'
                                                    onClick={() => cancelarHorario(h.id_horario)}
                                                    className='border border-black bg-black text-white px-2 py-1 text-xs'
                                                >
                                                    Cancelar
                                                </button>

                                            )}

                                            {[3, 5].includes(h.estado_servicio) && (

                                                <span className='text-neutral-500 text-xs'>
                                                    Sin acciones
                                                </span>

                                            )}

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {horarios.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={8}
                                        className='p-4 text-center text-neutral-600'
                                    >
                                        No hay horarios registrados
                                    </td>

                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    )
}