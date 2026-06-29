import { useAuth } from "@clerk/clerk-expo";
import { Redirect } from "expo-router";
import "../global.css";

export default function Index() {
  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) return null;

  if (isSignedIn) return <Redirect href={"/(root)/(tabs)" as any} />;

  return <Redirect href={"/sign-in" as any} />;
}