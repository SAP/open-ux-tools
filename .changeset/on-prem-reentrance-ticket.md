---
"@sap-ux/axios-extension": minor
---

FEAT: Add on-premise ABAP reentrance ticket SSO support via dedicated ADT endpoint, shared one-time interceptor helper, and `createForAbapOnPremWithReentranceTicket` factory. Also fixes interceptor eject-on-failure for both cloud and on-prem flows, 5xx probe handling, redirect-url encoding, and logoffUrl double-slash. `getReentranceTicketAuthInterceptor` is deprecated in favour of `attachReentranceTicketAuthInterceptor`.
