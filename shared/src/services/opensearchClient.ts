// import { Client } from '@opensearch-project/opensearch';

// Class OpenSearchClient {
//     private static instance: OpenSearchClient;

//     private construtor() {}

//     public static get(): OpenSearchClient {
//         if (!OpenSearchClient.instance) {
//             OpenSearchClient.instance = new OpenSearchClient();
//         }
//         return OpenSearchClient.instance;
//     }

//     public async healthCheck(): Promise<boolean> {
//         try {
//             // Assuming you have a method to check the health of OpenSearch
//             // This is a placeholder for actual health check logic
//             return true;
//         } catch (error) {
//             console.error('OpenSearch health check failed:', error);
//             return false;
//         }
//     }

//     public static close(): void {

//     }
// }
