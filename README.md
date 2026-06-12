# Ethereal — Sistema de Reservas

Plataforma web para gestionar reservas en negocios de servicios (salones de belleza, spas, etc.). Permite a los usuarios descubrir negocios, hacer reservas online y gestionar sus citas, mientras los negocios administran su agenda, finanzas y comunicación con clientes desde un dashboard propio.

---

## Funcionalidades principales

- **Landing page** con buscador, negocios destacados y testimonios
- **Autenticación** con email/contraseña y Google OAuth
- **Descubrir negocios** con filtros y búsqueda lateral
- **Reservas** — nueva reserva, checkout, reserva manual y listado de mis reservas
- **Dashboard de negocio** — agenda, panel de reservas, estadísticas y finanzas con exportación a PDF
- **Dashboard de usuario** — perfil, mis reservas, notificaciones y tickets de soporte
- **Chat en tiempo real** entre usuario y negocio vía WebSockets
- **Panel de administración** para gestión global
- **Notificaciones** en tiempo real
- **Páginas legales** — política de privacidad y términos de servicio

---

## Tecnologías usadas

| Categoría | Tecnología |
|---|---|
| Framework UI | React 19 |
| Build tool | Vite 7 |
| Estilos | Tailwind CSS 3 |
| Animaciones | Framer Motion, Anime.js |
| Enrutamiento | React Router DOM 7 |
| HTTP | Axios |
| Tiempo real | Socket.io Client |
| Gráficas | Recharts |
| Exportar PDF | jsPDF + jsPDF-AutoTable |
| Iconos | Lucide React |
| Estado global | React Context API |

---

## Estructura del proyecto

```
src/
├── api/          # Configuración de axios y endpoints (auth, reservas, negocios, etc.)
├── components/   # Componentes reutilizables (Navbar, Sidebar, Chat, Estadísticas...)
├── context/      # AuthContext — estado de autenticación global
├── hooks/        # Hooks personalizados (tema, título de página, socket de tickets)
├── lib/          # Utilidades generales
├── pages/        # Vistas de la app (Dashboard, Reservas, Admin, Perfil...)
└── services/     # Lógica de servicios externos
```

---

## Instalación y uso

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build
```

Requiere un archivo `.env` con las variables de entorno del backend (URL de la API, credenciales de Google OAuth, etc.).
