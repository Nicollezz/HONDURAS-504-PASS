'use client'

import { useAuthContext } from '@/providers/AuthProvider'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { Jornada } from '../../Modelos/Jornada'
import { Horario } from '../../Modelos/Horario'
import { UnidadRuta } from '../../Modelos/UnidadRuta'

export default function JornadasPage() {

    const { usuarioSesion, cerrarSesion } = useAuthContext()
    const router = useRouter()

    const [jornadas, setJornadas] = useState<Jornada[]>([])
    const [horarios, setHorarios] = useState<Horario[]>([])
    const [unidadesRuta, setUnidadesRuta] = useState<UnidadRuta[]>([])

    const [idEditando, setIdEditando] = useState<number | null>(null)
    const [id_horario, setIdHorario] = useState<number>(0)
    const [id_unidad_transporte, setIdUnidadTransporte] = useState<number>(0)
    const [hora_entrada, setHoraEntrada] = useState<string>('')
    const [hora_salida, setHoraSalida] = useState<string>('')

    // Obtener jornadas
    async function cargarJornadas() {
        try {
            const res = await axios.get(
                'http://localhost:5000/jornada'
            )

            setJornadas(res.data)

        } catch (error) {
            console.error(error)
            alert('Ocurrio un error al cargar las jornadas')
        }
    }

    // Obtener horarios pendientes de rutas activas
    async function cargarHorarios() {
        try {
            const res = await axios.get(
                'http://localhost:5000/horario'
            )

            const horariosDisponibles = res.data.filter(
                (h: Horario) =>
                    h.estado_servicio === 4 &&
                    h.ruta?.ruta_activa === true
            )

            setHorarios(horariosDisponibles)

        } catch (error) {
            console.error(error)
            alert('Ocurrio un error al cargar los horarios')
        }
    }

    // Obtener unidades asignadas a las rutas
    async function cargarUnidadesRuta() {
        try {
            const res = await axios.get(
                'http://localhost:5000/unidades-ruta'
            )

            setUnidadesRuta(res.data)

        } catch (error) {
            console.error(error)
            alert('Ocurrio un error al cargar las unidades')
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

        cargarJornadas()
        cargarHorarios()
        cargarUnidadesRuta()

    }, [usuarioSesion, router])

    if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
        return null
    }

    // Buscar el horario seleccionado
    const horarioSeleccionado = horarios.find(
        (h) => h.id_horario === id_horario
    )

    // Filtrar unidades correspondientes a la ruta
    const unidadesDisponibles = unidadesRuta.filter(
        (u) => u.id_ruta === horarioSeleccionado?.id_ruta
    )

    // Limpiar formulario
    function limpiarFormulario() {
        setIdEditando(null)
        setIdHorario(0)
        setIdUnidadTransporte(0)
        setHoraEntrada('')
        setHoraSalida('')
    }

    // Cambiar horario seleccionado
    function cambiarHorario(id: number) {
        setIdHorario(id)
        setIdUnidadTransporte(0)
    }

    // Crear o actualizar jornada
    async function guardarJornada() {

        try {

            if (
                id_horario === 0 ||
                id_unidad_transporte === 0 ||
                hora_entrada === '' ||
                hora_salida === ''
            ) {
                alert('Complete todos los campos obligatorios')
                return
            }

            if (hora_salida <= hora_entrada) {
                alert('La hora de salida debe ser posterior a la hora de entrada')
                return
            }

            const datosJornada = {
                id_horario,
                id_unidad_transporte,
                hora_entrada,
                hora_salida
            }

            if (idEditando !== null) {

                const res = await axios.put(
                    `http://localhost:5000/jornada/${idEditando}`,
                    datosJornada
                )

                if (res.status === 200) {

                    alert('Jornada actualizada correctamente')

                    limpiarFormulario()
                    cargarJornadas()
                }

            } else {

                const res = await axios.post(
                    'http://localhost:5000/jornada',
                    datosJornada
                )

                if (res.status === 201) {

                    alert('Jornada creada correctamente')

                    limpiarFormulario()
                    cargarJornadas()
                }
            }

        } catch (error) {

            console.error(error)

            if (axios.isAxiosError(error)) {
                alert(
                    error.response?.data?.mensaje ||
                    'Ocurrio un error al guardar la jornada'
                )
            } else {
                alert('Ocurrio un error al guardar la jornada')
            }
        }
    }

    // Seleccionar jornada para editar
    function seleccionarJornada(item: Jornada) {

        setIdEditando(item.id_jornada)
        setIdHorario(item.id_horario)
        setIdUnidadTransporte(item.id_unidad_transporte)

        setHoraEntrada(item.hora_entrada.slice(0, 5))
        setHoraSalida(item.hora_salida.slice(0, 5))
    }

    // Eliminar jornada
    async function eliminarJornada(id: number) {

        const confirmar = confirm(
            'Desea eliminar esta jornada? Esta accion no se puede deshacer.'
        )

        if (!confirmar) return

        try {

            const res = await axios.delete(
                `http://localhost:5000/jornada/${id}`
            )

            if (res.status === 200) {

                alert('Jornada eliminada correctamente')

                limpiarFormulario()
                cargarJornadas()
            }

        } catch (error) {

            console.error(error)

            if (axios.isAxiosError(error)) {
                alert(
                    error.response?.data?.mensaje ||
                    'Ocurrio un error al eliminar la jornada'
                )
            } else {
                alert('Ocurrio un error al eliminar la jornada')
            }
        }
    }

    return (

        <div className='min-h-screen bg-white text-black p-6'>

            <div className='max-w-7xl mx-auto'>

                {/* ENCABEZADO */}

                <div className='border-b border-black pb-3 mb-6 flex justify-between items-center'>

                    <h4 className='text-lg font-semibold uppercase tracking-wide'>
                        Gestion de Jornadas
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
                            ? 'Editar Jornada'
                            : 'Registrar Nueva Jornada'}

                    </h5>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4 text-sm'>

                        {/* HORARIO */}

                        <div>

                            <label className='block mb-1'>
                                Horario
                            </label>

                            <select
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none disabled:bg-neutral-100'
                                value={id_horario}
                                disabled={idEditando !== null}
                                onChange={(e) => cambiarHorario(Number(e.target.value))}
                            >

                                <option value={0}>
                                    Seleccione un horario
                                </option>

                                {horarios.map((h) => (

                                    <option
                                        key={h.id_horario}
                                        value={h.id_horario}
                                    >
                                        #{h.id_horario} - {h.ruta?.nombre_ruta} - {h.fecha_laboral}
                                    </option>

                                ))}

                            </select>

                        </div>

                        {/* UNIDAD DE TRANSPORTE */}

                        <div>

                            <label className='block mb-1'>
                                Unidad de transporte
                            </label>

                            <select
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none disabled:bg-neutral-100'
                                value={id_unidad_transporte}
                                disabled={!horarioSeleccionado}
                                onChange={(e) => setIdUnidadTransporte(Number(e.target.value))}
                            >

                                <option value={0}>
                                    Seleccione una unidad
                                </option>

                                {unidadesDisponibles.map((u) => (

                                    <option
                                        key={u.id_unidad_transporte}
                                        value={u.id_unidad_transporte}
                                    >
                                        {u.unidad?.placa} - Capacidad: {u.unidad?.capacidad}
                                    </option>

                                ))}

                            </select>

                            {id_horario !== 0 &&
                                unidadesDisponibles.length === 0 && (

                                <p className='text-red-700 text-xs mt-2'>
                                    No hay unidades asignadas a esta ruta
                                </p>

                            )}

                        </div>

                        {/* HORA DE ENTRADA */}

                        <div>

                            <label className='block mb-1'>
                                Hora de entrada
                            </label>

                            <input
                                type='time'
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none'
                                value={hora_entrada}
                                onChange={(e) => setHoraEntrada(e.target.value)}
                            />

                        </div>

                        {/* HORA DE SALIDA */}

                        <div>

                            <label className='block mb-1'>
                                Hora de salida
                            </label>

                            <input
                                type='time'
                                className='w-full border border-black bg-white text-black px-3 py-2 focus:outline-none'
                                value={hora_salida}
                                onChange={(e) => setHoraSalida(e.target.value)}
                            />

                        </div>

                    </div>

                    {/* BOTONES */}

                    <div className='flex gap-3 mt-4'>

                        <button
                            type='button'
                            onClick={guardarJornada}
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

                {/* TABLA DE JORNADAS */}

                <div className='border border-black overflow-x-auto'>

                    <table className='w-full text-left border-collapse text-sm'>

                        <thead>

                            <tr className='border-b border-black'>

                                <th className='p-3 border-r border-black'>
                                    ID
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Horario
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Ruta
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Placa
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Fecha
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Entrada
                                </th>

                                <th className='p-3 border-r border-black'>
                                    Salida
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

                            {jornadas.map((j) => (

                                <tr
                                    key={j.id_jornada}
                                    className='border-b border-black last:border-b-0'
                                >

                                    <td className='p-3 border-r border-black'>
                                        {j.id_jornada}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.id_horario}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.horario?.ruta?.nombre_ruta}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.unidad?.placa}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.horario?.fecha_laboral}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.hora_entrada.slice(0, 5)}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.hora_salida.slice(0, 5)}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {j.horario?.estado?.nombre_estado_servicio}
                                    </td>

                                    <td className='p-3'>

                                        <div className='flex gap-2'>

                                            {j.horario?.estado_servicio === 4 ? (

                                                <>

                                                    {j.horario?.ruta?.ruta_activa && (

                                                        <button
                                                            type='button'
                                                            onClick={() => seleccionarJornada(j)}
                                                            className='border border-black bg-white text-black px-2 py-1 text-xs'
                                                        >
                                                            Editar
                                                        </button>

                                                    )}

                                                    <button
                                                        type='button'
                                                        onClick={() => eliminarJornada(j.id_jornada)}
                                                        className='border border-black bg-black text-white px-2 py-1 text-xs'
                                                    >
                                                        Eliminar
                                                    </button>

                                                </>

                                            ) : (

                                                <span className='text-neutral-500 text-xs'>
                                                    Sin acciones
                                                </span>

                                            )}

                                        </div>

                                    </td>

                                </tr>
                            ))}

                            {jornadas.length === 0 && (

                                <tr>

                                    <td
                                        colSpan={9}
                                        className='p-4 text-center text-neutral-600'
                                    >
                                        No hay jornadas registradas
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