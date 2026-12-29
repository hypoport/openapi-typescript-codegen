import { readFileSync } from 'fs';

import { generate, HttpClient } from '../../';

describe('DELETE request headers', () => {
    it('uses the original wire names and preserves calls without headers', async () => {
        const output = './test/generated/delete-headers';
        const operation = {
            tags: ['group'],
            security: [{ oAuth2: [] }],
            responses: { '204': { description: 'Deleted' } },
        };
        await generate({
            input: {
                openapi: '3.0.0',
                info: { title: 'Headers', version: '1' },
                paths: {
                    '/cards': {
                        delete: {
                            ...operation,
                            operationId: 'deleteCard',
                            parameters: [
                                { in: 'header', name: 'If-Match', required: true, schema: { type: 'string' } },
                                { in: 'header', name: 'Idempotency-Key', required: true, schema: { type: 'string' } },
                                { in: 'header', name: 'X-Trace-Id', schema: { type: 'string' } },
                            ],
                        },
                    },
                    '/other': { delete: { ...operation, operationId: 'deleteOther' } },
                },
            },
            output,
            httpClient: HttpClient.AXIOS,
            postfixServices: 'ApiService',
            exportModels: false,
            exportCore: false,
        });
        const service = readFileSync(`${output}/services/GroupApiService.ts`, 'utf8');
        expect(service).toContain('httpClient.delete(url, accessToken, timeout, {');
        expect(service).toContain('"If-Match": ifMatch');
        expect(service).toContain('"Idempotency-Key": idempotencyKey');
        expect(service).toContain('...(xTraceId == null ? {} : { "X-Trace-Id": xTraceId })');
        expect(service).toContain('httpClient.delete(url, accessToken, timeout);');
    });
});
