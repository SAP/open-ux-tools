import type { BackendSystem } from '../entities/backend-system.js';
import { SystemType } from '../types.js';

/**
 * Determines the backend system type based on the authentication type and service keys (defaults to OnPrem).
 * This is required as legacy store systems may not provide explicit system type information.
 *
 * @param system - the backend system to determine the type for.
 * @returns - the system type or undefined if it cannot be determined.
 */
export function getBackendSystemType(system: BackendSystem): SystemType | undefined {
    let backendSystemType: SystemType;
    if (system.authenticationType === 'reentranceTicket') {
        backendSystemType = system.systemType === SystemType.AbapOnPrem ? SystemType.AbapOnPrem : SystemType.AbapCloud;
    } else if (system.serviceKeys) {
        /** @deprecated Basing the system type on the auth method is no longer supported since service key support removal */
        backendSystemType = SystemType.AbapCloud;
    } else if (system.authenticationType === 'basic' || system.username) {
        backendSystemType = SystemType.AbapOnPrem;
    }
    return backendSystemType;
}
