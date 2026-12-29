# Using the Caching Service

As an API developer, you can use the Caching Service as a storage solution to enable resource sharing between service instances, thereby ensuring High Availability of services. The Caching Service makes it possible to store, retrieve, and delete data associated with keys. The Caching Service is designed to make resource sharing possible for services that cannot be made stateless.

The Caching Service runs as part of the API Mediation Layer `apiml` component and stores data in Infinispan.

:::note
In Zowe V4, Infinispan is the only storage method of the Caching Service. The VSAM, Redis, and InMemory storage methods that were available in the Zowe V3 multi-service deployment are removed. For more information, see [Important updates in Zowe V4](../../whats-new/breaking-changes-v4.md).
:::

The Caching Service is available only for internal Zowe applications, and is not exposed to the internet. The Caching service supports a hot-reload scenario in which a client service requests all available service data. 

- [Using the Caching Service](#using-the-caching-service)
  - [Architecture](#architecture)
  - [Storage method](#storage-method)
  - [How to start the Service](#how-to-start-the-service)
  - [Methods to use the Caching Service API](#methods-to-use-the-caching-service-api)
  - [Configuration properties](#configuration-properties)
  - [Authentication](#authentication)

## Architecture

A precondition to provide for High Availability of all components within Zowe is the requirement that these components be either stateless, or for the resources of the service, to be offloaded to a location accessible by all instances of the service. This condition also applies to recently started instances. Some services, however, are not and cannot be stateless. The Caching Service is designed for these types of services.

REST APIs make it possible to create, delete, and update key-value pairs in the cache. Other APIs read a specific key-value pair or all key-value pairs in the cache.

Information from cached APIs is stored as a JSON in the following format:

```yml
{
  “key”: “keyValue”, 
  “value”: “valueValue”
}
```

## Storage method

The Caching Service stores data in Infinispan. Infinispan runs inside API ML on the z/OS platform. It can store data structures in key-value pairs, has high-availability support, and is highly performant.

For information about configuring the Caching Service for high availability, see [Configuring the Caching Service for high availability](../../user-guide/configure-caching-service-ha.md).

For more information about Infinispan, see [Using Infinispan as a storage solution through the Caching service](../../extend/extend-apiml/api-mediation-infinispan.md).

## How to start the Service

The Caching Service starts with API ML. It is part of the `apiml` component and cannot be started or stopped separately.

## Methods to use the Caching Service API

To apply a method to the Caching Service, use the following API path:

`/cachingservice/api/v1/cache` followed by `/{key}` for the GET and DELETE by key

Use the following methods with the Caching Service API:

- **`POST /cachingservice/api/v1/cache`**  
Creates a new key in the Cache

- **`GET /cachingservice/api/v1/cache`**  
Returns all key/value pairs for specific service

- **`PUT /cachingservice/api/v1/cache`**  
Updates the existing value for the given key. The key and the new value are sent in the JSON request body, for example `{"key": "myKey", "value": "newValue"}`. The key is not part of the URL.

- **`GET /cachingservice/api/v1/cache/{key}`**  
Returns the existing value for the given key

- **`DELETE /cachingservice/api/v1/cache/{key}`**  
Deletes a key/value pair

## Configuration properties

The Caching Service API appears in the API Catalog under the tile "API Mediation Layer API".

The Caching Service is configured in the `components.apiml` section of `zowe.yaml`. For the Infinispan storage properties, see [Infinispan configuration](../../extend/extend-apiml/api-mediation-infinispan.md).

## Authentication

The Caching Service requires mutual TLS (mTLS) authentication. mTLS authentication verifies the authenticity of the client. Calls routed through the API Gateway leverage client certificate forwarding. In this case, the client certificate provided in the mTLS with the API Gateway is forwarded as an HTTP header. The Caching Service is configured to accept HTTP headers only from trusted proxies. A trusted proxy is identified by `certificatesUrl` in the Caching Service configuration. The Certificates URL is configured automatically by the Zowe installation. Override this parameter with: `components.apiml.apiml.security.x509.certificatesUrls: <certificate-url-on-gateway>`. Calls without a valid client certificate generate a `403` response code: `Forbidden`.
