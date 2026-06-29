import { useSignIn } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";

export default function SignIn() {
    const router = useRouter();
    const { signIn, isLoaded, setActive } = useSignIn();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ identifier?: string; password?: string; code?: string }>({});

    const onSignInPress = async () => {
        if (!isLoaded) return;
        setIsLoading(true);
        setErrors({});

        try {
            const result = await signIn.create({
                identifier: email,
                password,
            });

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                router.replace("/");
            } else if (result.status === "needs_second_factor") {
                await signIn.prepareSecondFactor({ strategy: "phone_code" });
            } else if (result.status === "needs_new_password") {
                // handle if needed
                console.warn("User needs to set a new password.");
            } else {
                console.error("Sign-in attempt not complete:", result);
            }
        } catch (err: any) {
            const clerkErrors = err?.errors ?? [];
            const fieldErrors: typeof errors = {};
            for (const e of clerkErrors) {
                if (e.meta?.paramName === "identifier") fieldErrors.identifier = e.longMessage;
                else if (e.meta?.paramName === "password") fieldErrors.password = e.longMessage;
                else alert(e.longMessage ?? "Sign in failed");
            }
            setErrors(fieldErrors);
        } finally {
            setIsLoading(false);
        }
    };

    const onVerifyPress = async () => {
        if (!isLoaded) return;
        setIsLoading(true);
        setErrors({});

        try {
            const result = await signIn.attemptSecondFactor({
                strategy: "phone_code",
                code,
            });

            if (result.status === "complete") {
                await setActive({ session: result.createdSessionId });
                router.replace("/");
            }
        } catch (err: any) {
            const msg = err?.errors?.[0]?.longMessage ?? "Verification failed";
            setErrors({ code: msg });
        } finally {
            setIsLoading(false);
        }
    };

    const onResendCode = async () => {
        if (!isLoaded) return;
        try {
            await signIn.prepareSecondFactor({ strategy: "phone_code" });
            alert("New code sent!");
        } catch (err: any) {
            alert(err.errors?.[0]?.longMessage ?? "Failed to resend code");
        }
    };

    // MFA / needs_client_trust verification screen
    if (signIn?.status === "needs_second_factor") {
        return (
            <View className="flex-1 justify-center px-6 py-12 bg-white">
                <Image
                    source={require("../../assets/images/kribb.png")}
                    className="w-32 h-16 mb-8"
                    resizeMode="contain"
                />
                <Text className="text-3xl font-bold text-gray-800 mb-2">
                    Verify your account
                </Text>
                <Text className="text-gray-500 mb-8">We sent a code to {email}</Text>

                <TextInput
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
                    placeholder="Enter verification code"
                    placeholderTextColor="#9ca3af"
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                />
                {errors.code && (
                    <Text className="text-red-500 mb-5">{errors.code}</Text>
                )}

                <TouchableOpacity
                    onPress={onVerifyPress}
                    disabled={isLoading}
                    className="bg-blue-600 py-4 rounded-xl items-center mb-3"
                >
                    {isLoading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-base">Verify</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={onResendCode} className="py-2">
                    <Text className="text-blue-600">I need a new code</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            contentContainerStyle={{ flexGrow: 1 }}
            className="bg-white"
            keyboardShouldPersistTaps="handled"
        >
            <View className="flex-1 justify-center px-6 py-12">
                <Image
                    source={require("../../assets/images/kribb.png")}
                    className="w-32 h-16 mb-8"
                    resizeMode="contain"
                />
                <Text className="text-3xl font-bold text-gray-800 mb-2">
                    Welcome back
                </Text>
                <Text className="text-gray-500 mb-8">Sign in to your account</Text>

                <View className="gap-3 mb-4">
                    <TextInput
                        className="border border-gray-300 rounded-xl px-4 py-3"
                        placeholder="Email"
                        placeholderTextColor="#9ca3af"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    {errors.identifier && (
                        <Text className="text-red-500 mb-4">{errors.identifier}</Text>
                    )}

                    <TextInput
                        className="border border-gray-300 rounded-xl px-4 py-3"
                        placeholder="Password"
                        placeholderTextColor="#9ca3af"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        autoCapitalize="none"
                    />
                    {errors.password && (
                        <Text className="text-red-500 mb-4">{errors.password}</Text>
                    )}
                </View>

                <TouchableOpacity
                    onPress={onSignInPress}
                    disabled={isLoading}
                    className="bg-blue-600 py-4 rounded-xl items-center mb-4"
                >
                    {isLoading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-base">Sign In</Text>
                    )}
                </TouchableOpacity>

                <View className="flex-row justify-center">
                    <Text className="text-gray-500">Don&apos;t have an account </Text>
                    <Link href={"/sign-up"}>
                        <Text className="text-blue-600 font-semibold">Sign Up</Text>
                    </Link>
                </View>

                <View nativeID="clerk-captcha" />
            </View>
        </ScrollView>
    );
}