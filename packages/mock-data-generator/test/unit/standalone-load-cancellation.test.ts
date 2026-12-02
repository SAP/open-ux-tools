import type { MockDataServiceRequest } from '../../src/types.js';
import { mockStandaloneModelResources } from './synthetic-standalone-models.js';

const modelResources = await mockStandaloneModelResources();
const { createMockDataGenerator } = await import('../../src/public.js');
const { withElapsedCharged } = await import('../../src/standalone.js');
afterAll(modelResources.dispose);

const request = (signal?: AbortSignal): MockDataServiceRequest => ({
    metadata: {
        format: 'edmx',
        content: `<edmx:Edmx xmlns:edmx="http://docs.oasis-open.org/odata/ns/edmx" Version="4.0"><edmx:DataServices><Schema xmlns="http://docs.oasis-open.org/odata/ns/edm" Namespace="Demo">
<EntityType Name="T"><Key><PropertyRef Name="ID"/></Key><Property Name="ID" Type="Edm.Int32" Nullable="false"/></EntityType>
<EntityContainer Name="C"><EntitySet Name="Ts" EntityType="Demo.T"/></EntityContainer></Schema></edmx:DataServices></edmx:Edmx>`
    },
    service: { urlPath: '/load', odataVersion: '4.0' },
    targets: [{ name: 'Ts', kind: 'entity-set' }],
    existingData: {},
    ...(signal ? { signal } : {})
});

describe('model loading within the request', () => {
    it('stops waiting for a slow cold load when the request is cancelled', async () => {
        // given model verification that takes far longer than the caller waits
        const slowVerification = 2_000;
        const verify = modelResources.verifyPackagedModels.getMockImplementation();
        modelResources.verifyPackagedModels.mockImplementationOnce(async (...args) => {
            await new Promise((resolveDelay) => setTimeout(resolveDelay, slowVerification));
            if (!verify) {
                throw new Error('verification implementation is required');
            }
            return verify(...args);
        });
        const generator = await createMockDataGenerator({ executionMode: 'api' });
        const controller = new AbortController();
        const reason = new Error('cancelled by the caller');
        const startedAt = performance.now();
        setTimeout(() => controller.abort(reason), 50);

        // when the request is cancelled during the load
        const generation = generator.generateService(request(controller.signal), { mode: 'auto' });

        // then it rejects with the cancellation reason long before the load would end
        await expect(generation).rejects.toBe(reason);
        expect(performance.now() - startedAt).toBeLessThan(slowVerification / 2);
        await generator.dispose();
    });
});

describe('withElapsedCharged', () => {
    it('takes the time already spent from the whole-generation deadline', () => {
        expect(withElapsedCharged({ sftDeadlineMs: 20_000 }, 1_500.4)).toEqual({ sftDeadlineMs: 18_499 });
    });

    it('keeps at least one millisecond once the deadline has passed', () => {
        expect(withElapsedCharged({ sftDeadlineMs: 1_000 }, 5_000)).toEqual({ sftDeadlineMs: 1 });
    });

    it.each([
        ['no deadline', {}],
        ['an invalid deadline, left for validation to report', { sftDeadlineMs: -5 }]
    ])('leaves %s as it is', (_case, options) => {
        expect(withElapsedCharged(options, 1_000)).toBe(options);
    });
});
