# Fase 2.4 - Autenticacion

## Objetivo

Implementar autenticacion funcional inicial.

## Implementado

1. Login.
2. Logout.
3. Refresh Token.
4. Recuperar contrasena.
5. Cambiar contrasena.
6. Verificar email.
7. Middleware de autenticacion para Bearer token.
8. Sesiones persistidas con tokens opacos almacenados como hash.

## Decision

No se eligio todavia JWT, OAuth, OpenID Connect ni proveedor externo. La implementacion usa tokens opacos para mantener la decision reversible.
