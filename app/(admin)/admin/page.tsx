'use client';

import React from 'react';
import Link from 'next/link';

const DashboardCard = ({ 
  title, 
  description, 
  href, 
  icon, 
  count 
}: { 
  title: string; 
  description: string; 
  href: string; 
  icon: string; 
  count?: number;
}) => (
  <Link href={href} className="block">
    <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <span className="text-2xl">{icon}</span>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                {title}
              </dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">
                  {count !== undefined ? count : '—'}
                </div>
              </dd>
            </dl>
          </div>
        </div>
        <div className="mt-3">
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      </div>
    </div>
  </Link>
);

export default function AdminDashboard() {
  const dashboardItems = [
    {
      title: 'Eventos',
      description: 'Gestionar eventos de karting',
      href: '/admin/eventos',
      icon: '🏁',
      count: 0, // This will be populated from the database later
    },
    {
      title: 'Noticias',
      description: 'Administrar artículos y noticias',
      href: '/admin/noticias',
      icon: '📰',
      count: 0,
    },
    {
      title: 'Productos',
      description: 'Catálogo de productos',
      href: '/admin/productos',
      icon: '🛒',
      count: 0,
    },
    {
      title: 'Pilotos',
      description: 'Gestionar información de pilotos',
      href: '/admin/pilotos',
      icon: '👤',
      count: 0,
    },
    {
      title: 'Equipos',
      description: 'Administrar equipos de karting',
      href: '/admin/equipos',
      icon: '👥',
      count: 0,
    },
    {
      title: 'Pistas',
      description: 'Información de circuitos',
      href: '/admin/pistas',
      icon: '🏎️',
      count: 0,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Bienvenido al panel de administración de IAME Series Perú
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dashboardItems.map((item) => (
          <DashboardCard
            key={item.title}
            title={item.title}
            description={item.description}
            href={item.href}
            icon={item.icon}
            count={item.count}
          />
        ))}
      </div>

      <div className="mt-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Acciones Rápidas
            </h3>
            <div className="mt-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Link
                  href="/admin/eventos"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-iame-blue hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-iame-blue"
                >
                  Crear Evento
                </Link>
                <Link
                  href="/admin/noticias"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-iame-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-iame-red"
                >
                  Nueva Noticia
                </Link>
                <Link
                  href="/admin/productos"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-iame-blue"
                >
                  Añadir Producto
                </Link>
                <Link
                  href="/admin/pilotos"
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-iame-blue"
                >
                  Registrar Piloto
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}