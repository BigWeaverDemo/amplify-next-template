## AWS Amplify Next.js (App Router) Starter Template

This repository provides a starter template for creating applications using Next.js (App Router) and AWS Amplify, emphasizing easy setup for authentication, API, and database capabilities.

## Overview

This template equips you with a foundational Next.js application integrated with AWS Amplify, streamlined for scalability and performance. It is ideal for developers looking to jumpstart their project with pre-configured AWS services like Cognito, AppSync, and DynamoDB.

## Features

- **Authentication**: Setup with Amazon Cognito for secure user authentication.
- **Third-Party OIDC Authentication**: Support for Auth0, Okta, and Azure AD identity providers.
- **API**: Ready-to-use GraphQL endpoint with AWS AppSync.
- **Database**: Real-time database powered by Amazon DynamoDB.

## Third-Party OIDC Authentication Setup

This template supports federated authentication using OIDC (OpenID Connect) providers. The following providers are pre-configured:

- **Auth0**
- **Okta**
- **Azure AD**

### Prerequisites

Before configuring OIDC providers, ensure you have:

1. An AWS account with Amplify permissions
2. An account with your chosen OIDC provider (Auth0, Okta, or Azure AD)
3. Admin access to create applications in your identity provider

### Environment Variables and Secrets

OIDC provider credentials are managed through Amplify secrets. You'll need to configure the following secrets for each provider you want to enable:

#### Auth0 Configuration

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `AUTH0_CLIENT_ID` | Auth0 application client ID | `abc123def456` |
| `AUTH0_CLIENT_SECRET` | Auth0 application client secret | `your-client-secret` |
| `AUTH0_ISSUER_URL` | Auth0 tenant issuer URL | `https://your-tenant.auth0.com` |

#### Okta Configuration

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `OKTA_CLIENT_ID` | Okta application client ID | `0oa1234567890abcdef` |
| `OKTA_CLIENT_SECRET` | Okta application client secret | `your-client-secret` |
| `OKTA_ISSUER_URL` | Okta authorization server issuer URL | `https://your-org.okta.com` |

#### Azure AD Configuration

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `AZURE_AD_CLIENT_ID` | Azure AD application (client) ID | `12345678-abcd-1234-abcd-123456789012` |
| `AZURE_AD_CLIENT_SECRET` | Azure AD client secret value | `your-client-secret` |
| `AZURE_AD_ISSUER_URL` | Azure AD issuer URL | `https://login.microsoftonline.com/{tenant-id}/v2.0` |

### Setting Up Secrets in Amplify

Use the Amplify CLI to set secrets:

```bash
# Auth0 secrets
npx ampx sandbox secret set AUTH0_CLIENT_ID
npx ampx sandbox secret set AUTH0_CLIENT_SECRET
npx ampx sandbox secret set AUTH0_ISSUER_URL

# Okta secrets
npx ampx sandbox secret set OKTA_CLIENT_ID
npx ampx sandbox secret set OKTA_CLIENT_SECRET
npx ampx sandbox secret set OKTA_ISSUER_URL

# Azure AD secrets
npx ampx sandbox secret set AZURE_AD_CLIENT_ID
npx ampx sandbox secret set AZURE_AD_CLIENT_SECRET
npx ampx sandbox secret set AZURE_AD_ISSUER_URL
```

### Provider-Specific Setup Instructions

#### Auth0 Setup

1. **Create an Auth0 Application**
   - Log in to [Auth0 Dashboard](https://manage.auth0.com/)
   - Navigate to Applications → Create Application
   - Select "Regular Web Applications"
   - Name your application (e.g., "Amplify Next.js App")

2. **Configure Application Settings**
   - In your application settings, note the:
     - Domain (used for `AUTH0_ISSUER_URL` as `https://{domain}`)
     - Client ID (`AUTH0_CLIENT_ID`)
     - Client Secret (`AUTH0_CLIENT_SECRET`)

3. **Configure Callback URLs**
   - Add the following to "Allowed Callback URLs":
     ```
     https://{your-amplify-domain}/
     http://localhost:3000/
     ```
   - Add the following to "Allowed Logout URLs":
     ```
     https://{your-amplify-domain}/
     http://localhost:3000/
     ```
   - Add the following to "Allowed Web Origins":
     ```
     https://{your-amplify-domain}
     http://localhost:3000
     ```

4. **Enable OIDC Conformant**
   - In Advanced Settings → OAuth, ensure "OIDC Conformant" is enabled

#### Okta Setup

1. **Create an Okta Application**
   - Log in to [Okta Admin Console](https://login.okta.com/)
   - Navigate to Applications → Create App Integration
   - Select "OIDC - OpenID Connect"
   - Select "Web Application"

2. **Configure Application Settings**
   - Name your application (e.g., "Amplify Next.js App")
   - Note the Client ID (`OKTA_CLIENT_ID`) and Client Secret (`OKTA_CLIENT_SECRET`)
   - The issuer URL (`OKTA_ISSUER_URL`) is typically `https://{your-org}.okta.com`

3. **Configure Redirect URIs**
   - Add Sign-in redirect URIs:
     ```
     https://{your-amplify-domain}/
     http://localhost:3000/
     ```
   - Add Sign-out redirect URIs:
     ```
     https://{your-amplify-domain}/
     http://localhost:3000/
     ```

4. **Assign Users**
   - In the Assignments tab, assign users or groups who should have access

#### Azure AD Setup

1. **Register an Application**
   - Log in to [Azure Portal](https://portal.azure.com/)
   - Navigate to Azure Active Directory → App registrations → New registration
   - Name your application (e.g., "Amplify Next.js App")
   - Select appropriate account types (single tenant, multi-tenant, etc.)

2. **Configure Redirect URIs**
   - Add Redirect URIs (Web platform):
     ```
     https://{your-amplify-domain}/
     http://localhost:3000/
     ```

3. **Create Client Secret**
   - Navigate to Certificates & secrets → New client secret
   - Copy the secret value immediately (it won't be shown again)
   - This is your `AZURE_AD_CLIENT_SECRET`

4. **Note Application Details**
   - Application (client) ID → `AZURE_AD_CLIENT_ID`
   - Directory (tenant) ID → Used in issuer URL
   - `AZURE_AD_ISSUER_URL` format: `https://login.microsoftonline.com/{tenant-id}/v2.0`

5. **Configure Token Settings**
   - Navigate to Token configuration
   - Add optional claims: email, family_name, given_name

### OAuth Redirect URL Requirements

When deploying to production, you'll need to update the callback and logout URLs in `amplify/auth/resource.ts`:

```typescript
callbackUrls: [
  "http://localhost:3000/",
  "https://your-production-domain.amplifyapp.com/",
],
logoutUrls: [
  "http://localhost:3000/",
  "https://your-production-domain.amplifyapp.com/",
],
```

Also update the redirect URIs in each identity provider's configuration to include your production domain.

### OAuth Scopes

The following OAuth scopes are configured for all providers:

| Scope | Description |
|-------|-------------|
| `openid` | Required for OIDC authentication |
| `email` | Access to user's email address |
| `profile` | Access to user's profile information (name, picture, etc.) |

### Attribute Mapping

User attributes from OIDC providers are mapped to Cognito user attributes:

| OIDC Claim | Cognito Attribute |
|------------|-------------------|
| `email` | `email` |
| `family_name` | `familyName` |
| `given_name` | `givenName` |
| `name` | `fullname` |
| `picture` | `profilePicture` (Auth0, Okta only) |

### Testing OIDC Authentication

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to `http://localhost:3000`

3. Click on one of the provider buttons (Auth0, Okta, or Azure AD)

4. Complete the authentication flow with your provider

5. You should be redirected back to the application and see your user information

### Troubleshooting

#### Common Issues

1. **"Redirect URI mismatch" error**
   - Ensure the redirect URIs in your provider configuration exactly match those in `amplify/auth/resource.ts`
   - Check for trailing slashes - they must match exactly

2. **"Invalid client_id" error**
   - Verify the client ID secret is correctly set in Amplify
   - Check that the application is properly configured in your identity provider

3. **"Invalid issuer" error**
   - Ensure the issuer URL is correct and accessible
   - For Azure AD, include `/v2.0` at the end of the URL

4. **User attributes not appearing**
   - Verify the OIDC provider is configured to include the required claims
   - Check the attribute mapping in `amplify/auth/resource.ts`

## Deploying to AWS

For detailed instructions on deploying your application, refer to the [deployment section](https://docs.amplify.aws/nextjs/start/quickstart/nextjs-app-router-client-components/#deploy-a-fullstack-app-to-aws) of our documentation.

## Security

See [CONTRIBUTING](CONTRIBUTING.md#security-issue-notifications) for more information.

## License

This library is licensed under the MIT-0 License. See the LICENSE file.