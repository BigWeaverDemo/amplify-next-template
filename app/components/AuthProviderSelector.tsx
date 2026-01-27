"use client";

import { signInWithRedirect, signOut } from "aws-amplify/auth";

type OIDCProvider = "Auth0" | "Okta" | "AzureAD";

interface AuthProviderSelectorProps {
  isAuthenticated: boolean;
  onSignOut?: () => void;
}

const providerConfig: { name: OIDCProvider; label: string; icon: string }[] = [
  { name: "Auth0", label: "Sign in with Auth0", icon: "🔐" },
  { name: "Okta", label: "Sign in with Okta", icon: "🔑" },
  { name: "AzureAD", label: "Sign in with Azure AD", icon: "☁️" },
];

export function AuthProviderSelector({
  isAuthenticated,
  onSignOut,
}: AuthProviderSelectorProps) {
  const handleProviderSignIn = async (provider: OIDCProvider) => {
    try {
      await signInWithRedirect({
        provider: {
          custom: provider,
        },
      });
    } catch (error) {
      console.error(`Error signing in with ${provider}:`, error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      onSignOut?.();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="auth-provider-selector">
        <button onClick={handleSignOut} className="sign-out-button">
          Sign Out
        </button>
      </div>
    );
  }

  return (
    <div className="auth-provider-selector">
      <h3>Choose your sign-in method</h3>
      <div className="provider-buttons">
        {providerConfig.map((provider) => (
          <button
            key={provider.name}
            onClick={() => handleProviderSignIn(provider.name)}
            className="provider-button"
          >
            <span className="provider-icon">{provider.icon}</span>
            <span className="provider-label">{provider.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default AuthProviderSelector;
