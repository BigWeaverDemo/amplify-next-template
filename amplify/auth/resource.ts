import { defineAuth, secret } from "@aws-amplify/backend";

/**
 * Define and configure your auth resource with OIDC external providers
 * Supports Auth0, Okta, and Azure AD identity providers
 * @see https://docs.amplify.aws/gen2/build-a-backend/auth
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
    externalProviders: {
      oidc: [
        {
          name: "Auth0",
          clientId: secret("AUTH0_CLIENT_ID"),
          clientSecret: secret("AUTH0_CLIENT_SECRET"),
          issuerUrl: secret("AUTH0_ISSUER_URL"),
          scopes: ["openid", "email", "profile"],
          attributeMapping: {
            email: {
              attributeName: "email",
            },
            familyName: {
              attributeName: "family_name",
            },
            givenName: {
              attributeName: "given_name",
            },
            fullname: {
              attributeName: "name",
            },
            profilePicture: {
              attributeName: "picture",
            },
          },
        },
        {
          name: "Okta",
          clientId: secret("OKTA_CLIENT_ID"),
          clientSecret: secret("OKTA_CLIENT_SECRET"),
          issuerUrl: secret("OKTA_ISSUER_URL"),
          scopes: ["openid", "email", "profile"],
          attributeMapping: {
            email: {
              attributeName: "email",
            },
            familyName: {
              attributeName: "family_name",
            },
            givenName: {
              attributeName: "given_name",
            },
            fullname: {
              attributeName: "name",
            },
            profilePicture: {
              attributeName: "picture",
            },
          },
        },
        {
          name: "AzureAD",
          clientId: secret("AZURE_AD_CLIENT_ID"),
          clientSecret: secret("AZURE_AD_CLIENT_SECRET"),
          issuerUrl: secret("AZURE_AD_ISSUER_URL"),
          scopes: ["openid", "email", "profile"],
          attributeMapping: {
            email: {
              attributeName: "email",
            },
            familyName: {
              attributeName: "family_name",
            },
            givenName: {
              attributeName: "given_name",
            },
            fullname: {
              attributeName: "name",
            },
          },
        },
      ],
      callbackUrls: [
        "http://localhost:3000/",
        "https://localhost:3000/",
      ],
      logoutUrls: [
        "http://localhost:3000/",
        "https://localhost:3000/",
      ],
    },
  },
});
