# Integrating API ML with Zowe CLI

The Zowe API Mediation Layer (API ML) provides a secure single point of access to a defined set of mainframe services. API ML provides API management features such as high-availability, consistent security, and a single sign-on (SSO) and multi-factor authentication (MFA) experience.

The recommended way to interact with API ML is through the use of tokens.

Tokens allow you to access services through API ML without reauthenticating every time you issue a command. Tokens provide secure interaction between the client and server. When you issue commands to API ML, the mediation layer routes requests to an appropriate API instance based on system load and available API instances.

Tokens can be obtained by logging into API ML with a username and password, or a client certificate.

:::note

The `allowedLoginMethod` property in your configuration file configures which prompts you see when logging onto API ML. When the property is set with an API ML value, it also indicates to your client application that you are using API ML. To understand how this property works, or to change the setting, see [Configuring prompts for credentials](./cli-authentication-methods.md#configuring-prompts-for-credentials).

:::

## How token management works

When you log in with Zowe CLI, an API ML token is supplied and stored on your computer to be used in place of a username and password. The token provides a secure handshake with API ML when you issue commands so that you do not need to reauthenticate until the token expires.

:::note

Zowe CLI also supports standard token implementations such as Java Web Tokens (JWT) and Lightweight Third-Party Authentication (LTPA).

:::

### Logging in with username and password

Provide your username and password to generate a token and log in to API ML:

1. Log in to API ML:

    ```
    zowe auth login apiml
    ```
    
    This creates a [base profile](../appendix/zowe-glossary#base-profile) if there is not already one and updates the profile with a new token and it modifies the `authOrder` property on the default z/OSMF profile, if one exists, to use tokens. If none exists, provides instructions on how to configure your own z/OSMF profile.
    
2. When prompted, enter the following information:
    - Username
    - Password (can be a PIN concatenated with a second factor for MFA)
    - Host
    - Port for the API ML instance

    If prompted for the host and port, these values are stored in the base profile so that when you issue future commands, this information is used. The user name and password are not stored because they are used only once, and that is to obtain the token.

    If you do not want to store the token on your PC, append the `--show-token` option to the `login` command in Step 1. This returns the token value in your terminal for you to use on subsequent commands.

    If you already created a base profile, you might not be prompted for the host and port.

3. If you do not have a profile for the service, respond to Zowe CLI prompts for connection information to create a profile for the service.

    :::tip
    - To enable API ML for a service, establish a base path. See instructions for [team configuration](#specifying-a-base-path-with-zowe-team-configuration) or [Zowe V1 profiles](#specifying-a-base-path-with-zowe-v1-profiles).
    :::

    If you already have a profile in your configuration for the service you want to connect to, use a text editor to open the applicable configuration file and replace the `port` property with a `basePath` property to enable the use of API ML.

    A profile with a port number:

    ```json
        "type": "zosmf",
        "properties": {
            // highlight-start
            "port": 443
            // highlight-end
        }
    ```

    A profile with a base path:

    ```json
    "type": "zosmf",
        "properties": {
              // highlight-start
            "basePath": "/ibmzosmf/api/v1"
              // highlight-end
        }
    ```

     If you use the  `--show-token` option with the `login` command, you must manually supply the token on each command using the `--token-value` option. For example:

     ```
     zowe zos-files list data-set <searchPattern> --token-value <123>
     ```
    - `<searchPattern>`

        Specifies the data set search criteria (for example, `<IBMUSER.*>`)
    - `<123>`

        Specifies the token value supplied in Step 2.

:::note notes

* Tokens expire after a period of time defined by your security administrator. When a token expires, you must log in to API ML again to get a new token.
* If you omit connection details from a service profile, such as a `zosmf` profile, the CLI uses the information from your base profile.
* You can choose to specify all connection details on a service profile and connect directly to the service. Routing through API ML is not required.

:::

### Logging in with a client certificate

Use a client certificate to generate a token and log in to API ML:

```
zowe auth login apiml --host <APIML Host> --port <APIML Port> --cert-file <PEM Public Certificate Path> --cert-key-file <PEM Private Certificate Path>
```

- `<APIML Host>`

    Specifies the API ML host.
- `<APIML Port>`
    
    Specifies the API ML port.
- `<PEM Public Certificate Path>`

    Specifies the path for the PEM public certificate.
- `<PEM Private Certificate Path>`

    Specifies the path to the PEM private certificate.

Zowe CLI procures a security token from API ML and adds that token to the base profile in the applicable configuration file.

:::note notes

- If you have multiple types of configuration files and base profiles, see [How configuration files and profiles work together](../user-guide/cli-using-understand-profiles-configs.md#how-configuration-files-and-profiles-work-together) to learn which configuration and profile would be used to store the API ML token.

- If you have a self-signed certificate, specify the `--reject-unauthorized false` option on the preceding command to bypass certificate validation. Otherwise, the command fails to connect.

:::

### Logging out

Log out to prompt the API ML token to expire and remove it from your base profile:

```
zowe auth logout apiml
```

This causes the token to expire. Log in again to obtain a new token.

If you used the `--show token` option and never stored your token in profile, add the `--token-value` option to this command to invalidate the token. 

### Specifying a base profile

Base profiles contain mainframe connection information that is used by the service profiles in your configuration. There can be multiple base profiles in the same configuration file, including a default base profile. This could be the case, for example, if you run different systems for development and testing and use a different base profiles for each.

The `zowe auth login apiml` and `zowe auth logout apiml` commands use your configuration's default base profile when issued without additional options.

However, you might need to use a different base profile. To do so, add the `--base-profile` option to specify the base profile that you want to use when logging in or out of API ML.

- Use `--base-profile` to log in to API ML and save your token in a specific base profile that is not the default base profile:

    Logging in with a username and password for the first time:

    ```
    zowe auth login apiml --base-profile <profile_name> --host <APIML Host> --port <APIML Port> 

    ```

    Logging in with a client certificate for the first time:

    ```
    zowe auth login apiml --base-profile <profile_name> --host <APIML Host> --port <APIML Port> --cert-file <PEM Public Certificate Path> --cert-key-file <PEM Private Certificate Path> 
    ```

    Logging in with existing credentials saved elsewhere (for example, environment variables, in parent or nested profiles, base profiles, or other configuration files):

    ```
    zowe auth login apiml --base-profile <profile_name> --host <APIML Host> --port <APIML Port> --user <username> --password <user password> 
    ```

    :::note

    Depending on your configuration, your base profile could contain the values for most of these properties and you might not need to include these properties in your command:
    - `host`
    - `port`
    - `cert-file`, `cert-key-file` (instead of `user`, `password`)
    - `user`, `password` (instead of `cert-file`, `cert-key-file`)
    :::


- Use `--base-profile` when issuing commands with API ML:

    ```
    zowe zos-files list data-set <searchPattern> --base-profile <profile_name>
    ```

- Use `--base-profile` to log out of API ML and invalidate your token:

    ```
    zowe auth logout apiml --base-profile <profile_name>
    ```

### Accessing a service through API ML

To access mainframe services through API ML using the token in your base profile, use the `basePath` property in your service profile to indicate the base path of the API on the API ML instance that you want to access.

To establish a base path, see instructions for [team configuration](#specifying-a-base-path-with-zowe-team-configuration).

:::note

Ensure that you *do not* provide username, password, host, or port directly on the service commands or profiles. Supplying those options causes the CLI to ignore the API ML token in your base profile and access the service directly.

:::

#### Specifying a base path with Zowe team configuration

Use the following steps to specify a base path with Zowe [team configuration](../appendix/zowe-glossary.md#team-configuration):

1. Note the complete path for a z/OSMF instance registered to API ML.

    For example:

    ```
    https://<myapilayerhost>:<myAPIML port>/ibmzosmf/api/v1
    ```

    The format of base paths can vary based on how API ML is configured at your site. In this example, the base path is `ibmzosmf/api/v1`.

2. Using the example in Step 1, you can access z/OSMF through the APIML instance on commands by adding the `--base-path ibmzosmf/api/v1` option. 

3. To make this persistent and avoid adding this to commands, create or update a [service profile](../user-guide/cli-using-using-team-profiles.md#zowe-cli-profile-types) with the preceding base path in a **project** team configuration file. 

        ```
        zowe config set profiles.zosmf.properties.basePath <basePath> 
        ```

    Your service profile uses the token and credentials stored in your default base profile or the `--base-profile` option specified in the command.

    If you are using a **global** team configuration file (located in your home directory), add `--global-config` to the end of the command.

    Commands issued with this profile are routed through API ML to access an appropriate z/OSMF instance.

#### Specifying a base path with Zowe V1 profiles

See Integrating with API Mediation Layer in the [Zowe V1 documentation](https://docs.zowe.org/zowe-docs-v1.28.x.pdf).

### Accessing multiple services with SSO

If multiple services are registered to the API Mediation Layer at your site, Zowe CLI lets you access the services with single sign-on (SSO). Log in once to conveniently access all available services.

Edit your configuration file so that each service profile includes the `basePath` property and the corresponding value. Ensure that you do not provide username, password, host, or port in the service profiles. Supplying those options causes the CLI to ignore the token in your base profile and directly access the service.

For information about registering an API service at your site, see [Developing for API Mediation Layer](../extend/extend-apiml/onboard-overview).

### Accessing services through SSO and a service not through API ML

A scenario might exist where you log in to API ML with SSO, but you also want to access a different service *directly*.

In this case, your `zowe.config.json` file might look like the following client configuration:

:::warning
If using this code, replace the placeholder values (such as `example.com`) in the following snippet with your actual configuration details.
:::

```json showLineNumbers title="zowe.config.json"
{
    "$schema": "./zowe.schema.json",
    "defaults": {
        "zosmf": "zosmf_thru_apiml",
        "base": "my_one_base_profile",
        "tso": "tso",
        "ssh": "ssh"
    },
    "profiles": {
        // highlight-start
        "my_one_base_profile": {  // Base profile connection properties are used unless overridden
            "type": "base",
            "properties": {
                "host": "example.com",  // Both of the services are on this host
                "port": 7554, // Place APIML port in the base profile
            }
        },
        "zosmf_thru_apiml": { // A profile for connecting to z/OSMF through APIML
            "type": "zosmf",
            "properties": {
                "basePath": "ibmzosmf/api/v1" // APIML connections require a basePath (partial URL)
            },
            "secure": []
        },
        "zosmf_direct": { // A profile for connecting directly to z/OSMF
            "type": "zosmf",
            "properties": {
                "port": 443 // Override the APIML port with the direct z/OSMF port
            },
            "secure": [
                "user", // The user and password for the direct connection to z/OSMF
                "password"
            ]
        },
          // highlight-end
        "tso": {
            "type": "tso",
            "properties": {
                "account": "",
                "codePage": "1047",
                "logonProcedure": "IZUFPROC"
            },
            "secure": []
        },
        "ssh": {
            "type": "ssh",
            "properties": {
                "port": 22
            },
            "secure": [
                "user",
                "password"
            ]
        }
    },
    "autoStore": true
}
```

In the preceding configuration, the base profile `my_one_base_profile` (Lines 10-16) includes connection information to be used by the two z/OSMF service profiles, `zosmf_thru_apiml` (Lines 17-23) and `zosmf_direct` (Lines 24-33). Use `zosmf_thru_apiml` to connect to z/OSMF with API ML and `zosmf_direct` to connect to z/OSMF directly.

Use the configuration example to connect with z/OSMF using API ML's SSO feature:

1. Add a base profile that includes the information that API ML needs to connect to z/OSMF, like the host and port.
    - Include the `port` property and value to avoid entering the port number manually when logging into API ML.
2. Add a service profile for z/OSMF that includes the `basePath` property.
    - The base path indicates the starting point for the z/OSMF REST API.
    - Omit the host and port because these are supplied by the base profile.
3. Log in to API ML.
    - This creates an authentication token that is stored on your computer. The `tokenType` property is also added to your base profile.
4. Issue commands.
    - If you have multiple base profiles in your configuration, use the `--base-profile` option to specify which base profile to use with API ML.
    - Since the z/OSMF API ML profile is set as default, you do not need add the `--zosmf-profile` option on commands.

Use the configuration example to connect to z/OSMF directly:

1. Ensure that the base profile includes the information to connect directly to z/OSMF, like the host.
    - Leave the port information as it was set for API ML.
2. Add a service profile for z/OSMF that includes the `port` property and value.
    - This port number should match the port on the mainframe through which applications can access the z/OSMF REST services. This port number overrides the port in the base profile. 
3. Issue commands.
    - If you have multiple base profiles in your configuration, use the `--base-profile` option to specify which base profile to use for the host.
    - Since the z/OSMF direct profile is not set as default, you need to add `--zosmf-profile zosmf_direct` on commands to use/activate/choose this profile.

### Accessing services through SSO and a service through API ML but not SSO

You might want to access multiple services with SSO, but also access a service through API ML that is not SSO-enabled.

To perform SSO for the first set of services, edit your configuration file so that these service profiles include the `basePath` property and the corresponding value. Ensure that you do not provide username, password, host, or port in the service profiles. Supplying those options causes the CLI to ignore the token in your base profile and directly access the service.

To access the service that is *not* SSO-enabled, add the `basePath` property and value to that service profile and also include a secure array containing `user` and `password`. (The credentials are stored in your computer's secure vault.)

This ensures that the request is routed to API ML, but `user` and `password` that you provide in the non-SSO service profile overrides the credentials in your base profile. This lets you sign in to the individual service.
