# Authenticating with a JSON Web Token (JWT)

:::info Required roles: system administrator, security administrator
:::

One user authentication method available in Zowe is via JSON Web Token (JWT), whereby a token can be provided by a specialized service, which can then be used to provide authentication information.  

When a client authenticates with API Mediation Layer, the client receives the JWT which can then be used for further authentication. If z/OSMF is configured as the authentication provider and the client already received a JWT produced by z/OSMF, it is possible to reuse this token within API ML for authentication.

This article describes how services in the Zowe API ecosystem are expected to accept and use JWTs so that API clients have a stadardized experience. 

:::tip
For more information about authenticating with JWTs, see the Medium blog post [Single-Sign-On to z/OS REST APIs with Zowe](https://medium.com/zowe/single-sign-on-to-z-os-rest-apis-with-zowe-6e35fd022a95).
:::

By default, JWTs are produced by z/OSMF and the API Mediation Layer only serves as a proxy. For information about how to change who and how tokens are produced, see [Authentication Providers within Enable Single Sign On for Clients](./api-mediation/configuration-jwt.md#using-saf-as-an-authentication-provider).


## JWT-based Login Flow and Request/Response Format

The following sequence describes how authentication through JWTs works:

First, The API client obtains a JWT by using the POST method on the `/auth/login` endpoint of the API service that requires a valid user ID and password.

Secondly, the API client stores the JWT or cookie and sends the token with every request as a cookie with the name `apimlAuthenticationToken`.

## Obtaining a JWT

To obtain a JWT, call the endpoint with the credentials for either basic authentication or the client certificate.


- The full path for API ML is: ```/gateway/api/v1/auth/login```.  
The full URL follows the format: `https://<gateway-hostname>:<gateway-port>/gateway/api/v1/auth/login`.

- Credentials are provided in the JSON request or in Basic Authentication. **JSON Request Example:**

    ```json
    {
        "username": "...",
        "password": "..."
    }
    ```

- Successful login returns RC `204`, and an empty body with the token in the `apimlAuthenticationToken` cookie.

- Failed authentication returns RC `401` without `WWW-Authenticate`.

**Example:**

```bash
curl -X POST https://<gateway_hostname>:<gateway_port>/gateway/api/v1/auth/refresh -v --cert user.cer --key user.key -H "Cookie: apimlAuthenticationToken=eyJra...."
```

:::note
`<gateway-hostname>` is the hostname of the API Gateway. `<gateway-port>` is the port on which the API Gateway listens. In the following examples, `zowe` is used as a placeholder hostname and `7554` as a placeholder port.  Replace these placeholder values with your actual gateway hostname and port.
:::

The following output describes the status of the JWT:

```http
POST /gateway/api/v1/auth/login HTTP/1.1
Accept: application/json, */*
Content-Length: 40
Content-Type: application/json

{
    "username": "zowe",
    "password": "password"
}

HTTP/1.1 204
Set-Cookie: apimlAuthenticationToken=eyJhbGciOiJSUzI1NiJ9...; Path=/; Secure; HttpOnly
```
The output shows that the JWT was successfully created and issued to the client.

* **Status Code HTTP/1.1 204**  
A `204` No Content status code indicates that the request was successful, the user's credentials were authenticated, and the server fulfilled the request without needing to return an entry body.

* **The `Set-Cookie` Header**  
The server is actively sending the token back to the client's browser/application via the `apimlAuthenticationToken=` cookie. The actual token payload is the encoded string beginning with `eyJhbGciOiJSUzI1NiJ9....`


## Making an authenticated request

You can send a JWT with a request in two ways:

* Allow the API client to pass the JWT as a cookie header.
* Pass the JWT in the `Authorization: Bearer` header.

:::tip
The first option (using a cookie header) is recommended for web browsers with the attributes `Secure` and `HttpOnly`.
Browsers store and send cookies automatically.
Cookies are present on all requests, including those coming from DOM elements, and are compatible with web mechanisms such as CORS, SSE, or WebSockets.

Cookies are more diffcult to support in non-web applications.
Headers, such as `Authorization: Bearer`, can be used in non-web applications. Such headers, however, are difficult to use and secure in a web browser.
The web application needs to store these headers and attach these headers to all requests where headers are required.
:::

### Allow the API client to pass the JWT as a cookie header

One option to send a JWT with the request is for the API client to pass the JWT as a cookie header with the name `apimlAuthenticationToken`:

**Example:**

```http
GET /api/v1/greeting HTTP/1.1
Cookie: apimlAuthenticationToken=eyJhbGciOiJSUzI1NiJ9...

HTTP/1.1 200
...
```

### Pass the JWT in the `Authorization: Bearer` header

A second option to send a JWT with the request is to pass the JWT in the `Authorization: Bearer` header.

**Example:**

```http
GET /api/v1/greeting HTTP/1.1
Authorization: Bearer eyJhbGciOiJSUzI1NiJ9...

HTTP/1.1 200
...
```

## Validating JWTs

The API client does not need to validate tokens. API services must perform token validation themselves. If the API client receives a token from another source and needs to validate the JWT, or needs to check details in the token, such as user ID expiration, then the client can use the `/auth/query` endpoint provided by the service.

The JSON response contains the following fields:
* `creation`
* `expiration`
* `userId` 

These fields correspond to `iss`, `exp`, and `sub` JWT claims. The timestamps are in ISO 8601 format.

Execute the following _curl_ command to validate the existing JWT, and to retrieve the contents of the token: 

```bash
curl -k --cookie "apimlAuthenticationToken={token to query}" -X GET "https://<gateway-hostname>:<gateway-port>/gateway/api/v1/auth/query"
```

The following output describes the status of the JWT:  

```http
GET /gateway/api/v1/auth/query HTTP/1.1
Connection: keep-alive
Cookie: apimlAuthenticationToken=eyJhbGciOiJSUzI1NiJ9...

HTTP/1.1 200
Content-Type: application/json;charset=UTF-8

{
    "userId": "zowe",
    "creation": "2019-11-29T13:39:18.000+0000",
    "expiration": "2019-11-30T13:39:18.000+0000"
}
```
The specific details from the output confirms the status of the token:

* **Status Code HTTP/1.1 200**  
An HTTP `200` OK response means the query endpoint successfully processed the request and verified that the token provided in the cookie is authentic and valid.

* **Active User Identity ("userId": "zowe")**  
The output confirms that the token belongs to a valid, recognized user ID (`zowe`), mapping directly to the JWT sub (subject) claim.

* **Token Lifespan Status**  
The JSON body returns the exact lifespan metadata of the token, confirming it is within its valid operational window:


## Refreshing the JWT 

API Clients can refresh the existing token to prolong the validity period. 

Use the `auth/refresh` endpoint to prolong the validity period of the token.

The `auth/refresh` endpoint generates a new token for the user based on the valid JWT. The full path of the `auth/refresh` endpoint appears as the following URL:

```
https://<gateway-hostname>:<gateway-port>/gateway/api/v1/auth/refresh
```
The new token overwrites the old cookie with a Set-Cookie header. As part of the process, the old token becomes invalidated and is no longer usable.

:::note Notes:
- The endpoint is disabled by default. For more information, see [Enable JWT endpoint](./api-mediation/configuration-jwt.md#enabling-a-jwt-refresh-endpoint).
- The endpoint is protected by a client certificate.
- Without a valid, trusted client certificate, the request returns HTTP `403` with an empty body (shown as `null` by many HTTP clients). The response contains no ZWE message, and the error does not indicate an SAF authorization failure.
- Verify that the client presents a certificate issued by a CA in the Gateway truststore. This is the current behavior and a dedicated error message is tracked in [zowe/api-layer#5063](https://github.com/zowe/api-layer/issues/5063). The `auth/ticket` endpoint has the same requirement. For more information, see [Requesting a PassTicket](#requesting-a-passticket).
- The refresh request requires the token in one of the following formats:
  - Cookie named `apimlAuthenticationToken`.
  - Bearer authentication
  
:::

For more information, see the OpenAPI documentation of the API Mediation Layer in the API Catalog.

The following request receives a valid JWT and returns the new valid JWT. As such, the expiration time is reset. 

```bash
curl -v -X POST "https://<gateway-hostname>:<gateway-port>/gateway/api/v1/auth/refresh" -d '{"username":"zowe","password":"zowe"}'
```

The following output describes the status of the JWT: 

```http
POST /gateway/api/v1/auth/refresh HTTP/1.1
Accept: application/json, */*
Content-Length: 40
Content-Type: application/json

{
    "username": "zowe",
    "password": "zowe"
}

HTTP/1.1 204
Set-Cookie: apimlAuthenticationToken=eyJhbGciOiJSUzI1NiJ9...; Path=/; Secure; HttpOnly
```

The output explains the status of the JWTs involved:

* **Status Code HTTP/1.1 204**  
Just like the login flow, the `204` No Content status means the server successfully authorized the request and performed the action without needing to return a JSON response body.

* **Issuance of a New JWT**  
The Set-Cookie header contains a brand new `apimlAuthenticationToken`. Because this is a fresh token, its expiration timer has been completely reset, granting the client a prolonged validity window.

* **Invalidation of the Old JWT**  
While not explicitly visible in the string text of the cookie itself, the context of a successful `204` response at this endpoint indicates that the previous JWT is now invalidated and can no longer be used for authentication.

## Requesting a PassTicket

API clients can request a PassTicket for the user associated with a valid JWT.

Use the `auth/ticket` endpoint to generate a PassTicket. The full path of the `auth/ticket` endpoint appears as the following URL:

```
https://<gateway-hostname>:<gateway-port>/gateway/api/v1/auth/ticket
```

Send a `POST` request with a JSON body that contains the `applicationName` parameter, which is the name of the application (APPLID) for which the PassTicket is generated. If the parameter is missing, the request returns HTTP `400`. The response is a JSON object that contains the generated `ticket`, together with the `userId`, `applicationName`, and `token` that the ticket was generated for.

```bash
curl -X POST "https://<gateway-hostname>:<gateway-port>/gateway/api/v1/auth/ticket" \
  --cert <client-cert.pem> --key <client-key.pem> \
  -H "Authorization: Bearer <jwt>" \
  -H "Content-Type: application/json" \
  -d '{"applicationName": "<APPLID>"}'
```

:::note Notes:
- The endpoint is protected by a client certificate.
- Without a valid, trusted client certificate, the request returns HTTP `403` with an empty body (shown as `null` by many HTTP clients). The response contains no ZWE message, and the error does not indicate an SAF authorization failure.
- Verify that the client presents a certificate issued by a CA in the Gateway truststore. This is the current behavior and a dedicated error message is tracked in [zowe/api-layer#5063](https://github.com/zowe/api-layer/issues/5063). The `auth/refresh` endpoint has the same requirement. For more information, see [Refreshing the JWT](#refreshing-the-jwt).
- The ticket request requires the token in one of the following formats:
    - Cookie named `apimlAuthenticationToken`.
    - Bearer authentication
:::

## Token format

The JWT must contain the unencrypted claims `sub`, `iat`, `exp`, `iss`, and `jti`. Specifically, the `sub` is the z/OS user ID, and `iss` is the name of the service that issued the JWT.

:::note
For more information about JWT formatting, see the paragraph 4.1 [Registered Claim Names](https://tools.ietf.org/html/rfc7519#section-4.1) in the Internet Engineering Task Force (IETF) memo that describes JSON Web Tokens.
:::

The JWT must use the RS256 signature algorithm. The secret used to sign the JWT is an asymmetric key generated during installation.

**Example**:

```json
{
  "sub": "zowe",
  "iat": 1575034758,
  "exp": 1575121158,
  "iss": "Zowe Sample API Service",
  "jti": "ac2eb63e-caa6-4ccf-a527-95cb61ad1646"
}
```


## Verifying the JWT signature

API ML signs the authentication JWT with an asymmetric private key that is generated during Zowe keystore configuration, using the RS256 signature algorithm.

* **Private key location**  
The private key is stored under the alias `localhost` in the PKCS12 keystore at `${KEYSTORE_DIRECTORY}/localhost/localhost.keystore.p12`. The Gateway reads the public key that is required to validate the JWT signature from the keystore.

* **Public key verification**  
Third-party applications can validate the JWT signature programmatically by retrieving the public key from one of the following Gateway endpoints:
    * `/gateway/api/v1/auth/keys/public` returns the public key in PEM format.
    * `/gateway/api/v1/auth/keys/public/all` and `/gateway/api/v1/auth/keys/public/current` return a JSON Web Key Set in [JWK format](https://datatracker.ietf.org/doc/html/rfc7517).

## z/OSMF JSON Web Token support

You can enable your z/OSMF instance to support JWTs. For more information, see [Enabling JSON Web Token support](https://www.ibm.com/docs/en/zos/3.1.0?topic=configurations-enabling-json-web-token-support) in the IBM documentation. In this case, API ML adopts and passes through the JWT that z/OSMF generates, instead of generating a unique Zowe JWT.

With this setup:

* The core authentication endpoints `/gateway/api/v1/auth/login` and `/gateway/auth/check` remain fully functional and work in the same way with or without z/OSMF JWT.
* The Gateway endpoints `/gateway/api/v1/auth/keys/public/all` and `/gateway/api/v1/auth/keys/public/current` serve the z/OSMF JSON Web Key (JWK) dynamically, so that clients can verify token signatures natively.
