import type { ConfigContext } from "expo/config";

// Google sign-in needs the iOS client ID reversed as a URL scheme. Until that ID is set, the app builds without sign-in.
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const googleSignIn = iosClientId
  ? [
      [
        "@react-native-google-signin/google-signin",
        { iosUrlScheme: `com.googleusercontent.apps.${iosClientId.replace(/\.apps\.googleusercontent\.com$/, "")}` },
      ],
    ]
  : [];

export default ({ config }: ConfigContext) => ({
  ...config,
  plugins: [...(config.plugins ?? []), ...googleSignIn],
});
