# Using the Caching Service

As an API developer, you can use the Caching Service as a storage solution to enable resource sharing between service instances, thereby ensuring High Availability of services. The Caching Service makes it possible to store, retrieve, and delete data associated with keys. The Caching Service is designed to make resource sharing possible for services that cannot be made stateless by using following backends:

- Using Infinispan that is part of Caching Service
- Using Redis running off-platform
- \{Deprecated\} Using VSAM
- \{Development Use Only\} Using InMemory

:::note
In the current implementation of the Caching Service, Infinispan is recommended for the storage of key/value pairs for production, as it has the best performance characteristics without additional services.
:::

The Caching Service is available only for internal Zowe applications, and is not exposed to the internet. The Caching service supports a hot-reload scenario in which a client service requests all available service data. 

- [Using the Caching Service](#using-the-caching-service)
  - [Architecture](#architecture)
  - [Storage methods](#storage-methods)
    - [Infinispan (recommended)](#infinispan-recommended)
    - [VSAM (deprecated)](#vsam-deprecated)
    - [Redis](#redis)
    - [InMemory](#inmemory)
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

## Storage methods

The Caching Service supports the following storage solutions, which provide the option to add custom implementation.  

:::note
In the recommended single-service deployment mode, only Infinispan is supported. The VSAM, Redis, and InMemory storage methods apply only to supported multi-service deployments.
:::

For information about configuring your storage method for the Caching Service for high availability, see [Configuring the Caching Service for high availability](../../user-guide/configure-caching-service-ha.md).

### Infinispan (recommended)

Infinispan is a storage solution that can also run on the z/OS platform. It can store data structures in key-value pairs, has high-availability support, and is highly performant.

For more information about the Infinispan storage access method, see [Using Infinispan as a storage solution through the Caching service](../../extend/extend-apiml/api-mediation-infinispan.md).

### VSAM (deprecated)

VSAM can be used to organize records into four types of data sets: key-sequenced, entry-sequenced, linear, or relative record. Use VSAM as the storage solution for production. VSAM is used primarily for applications and is not used for source programs, JCL, or executable modules. ISPF cannot be used to display or edit VSAM files.

For more information about the VSAM storage access method, see [Using VSAM as a storage solution through the Caching Service](../../extend/extend-apiml/api-mediation-vsam.md)

### Redis

Redis is a common storage solution that runs outside of the z/OS platform. It can store data structures in key-value pairs, has high-availability support, and is highly performant.

For more information about the Redis storage access method, see [Using Redis as a storage solution through the Caching Service](../../extend/extend-apiml/api-mediation-redis.md).

### InMemory

The InMemory storage method is a method suitable for testing and integration verification. Be sure not to use InMemory storage in production.
The key/value pairs are stored only in the memory of a single instance of the service. As such, the key/value pairs do not persist.

## How to start the Service

By default, the Caching Service starts along with the other Zowe components. To prevent the Caching Service from starting, set
`components.caching-service.enabled` to `false` in `zowe.yaml`.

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

The Caching Service uses the standard YAML structure for configuration. The service is built on top of the Spring enabler. As such, it dynamically registers to the API Mediation Layer. The service appears in the API Catalog under the tile, "Zowe Applications".

* **`components.caching-service.storage.size`**  
This property limits the size of the Caching Service. In the VSAM and InMemory implementations, this property represents the number of records stored before the eviction strategy is initiated. The default value is `10000`.  
<!-- AI-INFERENCE (not in issue #5216): the default is derived from api-layer start.sh scripts (-Dcaching.storage.size default 10000), replacing the earlier documented value of 100. -->

**Note:** Different implementations may implement this property differently.

* **`components.caching-service.storage.evictionStrategy`**  
This parameter specifies service behavior when the limit of records is reached. The default value is `reject`.

  where:
  
  * **reject**  
  rejects the new item with the HTTP status code `507` when the service reaches the configured maximum number

  * **removeOldest**  
  removes the oldest item in the cache when the service reaches the configured maximum number

## Authentication

The Caching Service requires mutual TLS (mTLS) authentication. mTLS authentication verifies the authenticity of the client. Calls routed through the API Gateway leverage client certificate forwarding. In this case, the client certificate provided in the mTLS with the API Gateway is forwarded as an HTTP header. The Caching Service is configured to accept HTTP headers only from trusted proxies. A trusted proxy is identified by `certificatesUrl` in the Caching Service configuration. The Certificates URL is configured automatically by the Zowe installation. Override this parameter with: `components.caching-service.apiml.security.x509.certificatesUrl: <certificate-url-on-gateway>`. Calls without a valid client certificate generate a `403` response code: `Forbidden`.
