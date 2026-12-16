import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import type { AnyObjectSchema, SchemaOutput } from '@modelcontextprotocol/sdk/server/zod-compat.js';
import { getMethodLiteral } from '@modelcontextprotocol/sdk/server/zod-json-schema-compat.js';
import {
    InitializeRequestSchema,
    InitializeResultSchema,
    type InitializeRequest,
    type InitializeResult
} from '@modelcontextprotocol/sdk/types.js';

type RequestHandler = Parameters<Server['setRequestHandler']>[1];

/** Preserves SDK client state while allowing customization of the initialization response. */
export class McpServerWithInitialization extends Server {
    /** Runs after SDK initialization, before the initialize response is sent to the client. */
    oninitialize?: (
        request: InitializeRequest,
        result: InitializeResult
    ) => InitializeResult | Promise<InitializeResult>;

    /**
     * Wraps the initialize handler registered by the SDK constructor.
     * All other handlers keep the SDK's normal registration and validation.
     *
     * @param requestSchema Schema identifying the request method.
     * @param handler Request handler supplied by the SDK or application.
     */
    override setRequestHandler<T extends AnyObjectSchema>(
        requestSchema: T,
        handler: (request: SchemaOutput<T>, extra: Parameters<RequestHandler>[1]) => ReturnType<RequestHandler>
    ): void {
        if (getMethodLiteral(requestSchema) !== 'initialize') {
            super.setRequestHandler(requestSchema, handler);
            return;
        }
        super.setRequestHandler(requestSchema, async (request, extra) => {
            const result = await handler(request, extra);
            // Read the hook when the request arrives, after subclass construction has completed.
            return this.oninitialize
                ? this.oninitialize(InitializeRequestSchema.parse(request), InitializeResultSchema.parse(result))
                : result;
        });
    }
}
