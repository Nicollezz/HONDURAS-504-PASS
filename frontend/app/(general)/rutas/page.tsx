'use client'

import { useAuthContext } from '@/providers/AuthProvider'
import axios from 'axios'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { Ruta } from '../../Modelos/Ruta'

export default function RutasPage() {

    const { usuarioSesion, cerrarSesion } = useAuthContext()
    const router = useRouter()

    const [rutas, setRutas] = useState<Ruta[]>([])
    const [idEditando, setIdEditando] = useState<number | null>(null)
    const [nombre_ruta, setNombreRuta] = useState<string>('')

  
    async function cargarRutas() {
        try {
            const res = await axios.get('http://localhost:5000/ruta')
            setRutas(res.data)
        } catch (error) {
            console.error(error)
            alert('Ocurrio un error al cargar las rutas')
        }
    }

    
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

        cargarRutas()

    }, [usuarioSesion, router])

    if (!usuarioSesion || usuarioSesion.id_rol_usuario !== 1) {
        return null
    }


    function limpiarFormulario() {
        setIdEditando(null)
        setNombreRuta('')
    }

  
    async function guardarRuta() {
        try {
            if (nombre_ruta.trim() === '') {
                alert('Ingrese el nombre de la ruta')
                return
            }

            if (idEditando !== null) {

                const res = await axios.put(
                    `http://localhost:5000/ruta/${idEditando}`,
                    { nombre_ruta }
                )

                if (res.status === 200) {
                    alert('Ruta actualizada correctamente')
                    limpiarFormulario()
                    cargarRutas()
                }

            } else {

                const res = await axios.post(
                    'http://localhost:5000/ruta',
                    { nombre_ruta }
                )

                if (res.status === 201) {
                    alert('Ruta creada correctamente')
                    limpiarFormulario()
                    cargarRutas()
                }
            }

        } catch (error) {
            console.error(error)

            if (axios.isAxiosError(error)) {
                alert(
                    error.response?.data?.mensaje ||
                    'Ocurrio un error al guardar la ruta'
                )
            } else {
                alert('Ocurrio un error al guardar la ruta')
            }
        }
    }

  
    function seleccionarRuta(item: Ruta) {
        setIdEditando(item.id_ruta)
        setNombreRuta(item.nombre_ruta)
    }


    async function desactivarRuta(id: number) {

        const confirmar = confirm(
            'Desea desactivar esta ruta? Sus horarios asociados que esten pendientes, retrasados o en curso seran cancelados.'
        )

        if (!confirmar) return

        try {
            const res = await axios.delete(
                `http://localhost:5000/ruta/${id}`
            )

            if (res.status === 200) {

                alert(
                    `Ruta desactivada correctamente. Horarios cancelados: ${res.data.horarios_cancelados}`
                )

                limpiarFormulario()
                cargarRutas()
            }

        } catch (error) {
            console.error(error)
            alert('Ocurrio un error al desactivar la ruta')
        }
    }

    return (
        <div className='min-h-screen bg-white text-black p-6'>
            <div className='max-w-5xl mx-auto'>

                {/* ENCABEZADO */}

                <div className='border-b border-black pb-3 mb-6 flex justify-between items-center'>

                    <h4 className='text-lg font-semibold uppercase tracking-wide'>
                        Gestion de Rutas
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
                            ? 'Editar Ruta'
                            : 'Registrar Nueva Ruta'}
                    </h5>

                    <div className='grid grid-cols-1 md:grid-cols-2 gap-3 text-sm'>

                        <input
                            type='text'
                            placeholder='Nombre de la ruta'
                            className='border border-black bg-white text-black px-3 py-2 focus:outline-none placeholder-neutral-500'
                            value={nombre_ruta}
                            maxLength={100}
                            onChange={(e) => setNombreRuta(e.target.value)}
                        />

                    </div>

                    <div className='flex gap-3 mt-4'>

                        <button
                            type='button'
                            onClick={guardarRuta}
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

                {/* TABLA DE RUTAS */}

                <div className='border border-black overflow-x-auto'>

                    <table className='w-full text-left border-collapse text-sm'>

                        <thead>
                            <tr className='border-b border-black bg-white'>

                                <th className='p-3 border-r border-black font-semibold'>
                                    ID
                                </th>

                                <th className='p-3 border-r border-black font-semibold'>
                                    Nombre de Ruta
                                </th>

                                <th className='p-3 border-r border-black font-semibold'>
                                    Estado
                                </th>

                                <th className='p-3 font-semibold'>
                                    Acciones
                                </th>

                            </tr>
                        </thead>

                        <tbody>

                            {rutas.map((r) => (

                                <tr
                                    key={r.id_ruta}
                                    className='border-b border-black last:border-b-0'
                                >

                                    <td className='p-3 border-r border-black'>
                                        {r.id_ruta}
                                    </td>

                                    <td className='p-3 border-r border-black'>
                                        {r.nombre_ruta}
                                    </td>

                                    <td className='p-3 border-r border-black'>

                                        <span className={
                                            r.ruta_activa
                                                ? 'text-green-700 font-semibold'
                                                : 'text-red-700 font-semibold'
                                        }>
                                            {r.ruta_activa
                                                ? 'Activa'
                                                : 'Inactiva'}
                                        </span>

                                    </td>

                                    <td className='p-3'>

                                        <div className='flex gap-2'>

                                            <button
                                                type='button'
                                                onClick={() => seleccionarRuta(r)}
                                                className='border border-black bg-white text-black px-2 py-1 text-xs'
                                            >
                                                Editar
                                            </button>

                                            {r.ruta_activa && (
                                                <button
                                                    type='button'
                                                    onClick={() => desactivarRuta(r.id_ruta)}
                                                    className='border border-black bg-black text-white px-2 py-1 text-xs'
                                                >
                                                    Desactivar
                                                </button>
                                            )}

                                        </div>

                                    </td>

                                </tr>
                            ))}

                            {rutas.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={4}
                                        className='p-4 text-center text-neutral-600'
                                    >
                                        No hay rutas registradas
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