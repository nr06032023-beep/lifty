# Wireframes funcionales

## Regla

Antes de implementar nuevas pantallas, se define su estructura funcional: pagina, secciones, formulario, acciones, navegacion y validaciones.

## Organizaciones - Listado

Pagina: Organizaciones.

Secciones:

1. Encabezado.
2. Tabla de organizaciones.
3. Accion principal.

Acciones:

1. Crear organizacion.
2. Ver detalle.
3. Editar.

Validaciones:

1. La tabla debe manejar estado vacio.
2. El estado debe ser visible.

## Organizaciones - Crear y editar

Pagina: Formulario de organizacion.

Secciones:

1. Datos generales.
2. Configuracion.
3. Datos fiscales.

Formulario:

1. Nombre.
2. Slug.
3. Estado.
4. Zona horaria.
5. Moneda.
6. Idioma.
7. Logo.
8. Datos fiscales.

Acciones:

1. Guardar.

Validaciones:

1. Nombre requerido.
2. Slug requerido al crear.
3. Moneda de tres caracteres.

## Usuarios

Pagina: Usuarios.

Secciones:

1. Listado.
2. Alta.
3. Edicion.
4. Perfil.

Formulario:

1. Nombre.
2. Apellido.
3. Email.
4. Contrasena al crear.
5. Telefono.
6. Foto.
7. Estado.

Acciones:

1. Crear.
2. Editar.
3. Ver perfil.

## Roles y permisos

Pagina: Roles.

Secciones:

1. Listado de roles.
2. Formulario de rol.
3. Asignacion de permisos.

Acciones:

1. Crear rol.
2. Editar rol.
3. Asignar permiso.

Validaciones:

1. Nombre requerido.
2. Permisos solo desde catalogo existente.

## Autenticacion

Paginas:

1. Login.
2. Recuperar contrasena.
3. Cambiar contrasena.

Acciones:

1. Iniciar sesion.
2. Solicitar recuperacion.
3. Cambiar contrasena.

## Dashboard

Pagina: Dashboard.

Secciones:

1. Organizacion actual.
2. Metricas operativas.
3. Accesos rapidos.

Metricas:

1. Alumnos.
2. Entrenadores.
3. Membresias activas.
4. Proximos vencimientos.

## Navegacion

Componentes:

1. Sidebar.
2. Header.
3. Breadcrumbs.
4. Menu de usuario.
5. Selector de organizacion.
6. Menu responsive.
