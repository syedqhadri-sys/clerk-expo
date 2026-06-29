import { useAuth, useSignUp } from "@clerk/clerk-expo";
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

export default function SignUp() {
    const router = useRouter();
    const { signUp, isLoaded } = useSignUp();
    const { isSignedIn } = useAuth();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const [pendingVerification, setPendingVerification] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{
        firstName?: string;
        lastName?: string;
        email?: string;
        password?: string;
        code?: string;
    }>({});

    if (isSignedIn) return null;

    const onSignUpPress = async () => {
        if (!isLoaded) return;

        setIsLoading(true);
        setErrors({});
        try {
            await signUp.create({
                emailAddress: email,
                password,
                firstName,
                lastName,
            });

            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            setPendingVerification(true);
        } catch (err: any) {
            const clerkErrors = err?.errors ?? [];
            const fieldErrors: typeof errors = {};

            for (const e of clerkErrors) {
                const param = e.meta?.paramName;
                if (param === "email_address") fieldErrors.email = e.longMessage;
                else if (param === "password") fieldErrors.password = e.longMessage;
                else if (param === "first_name") fieldErrors.firstName = e.longMessage;
                else if (param === "last_name") fieldErrors.lastName = e.longMessage;
                else alert(e.longMessage ?? "Something went wrong");
            }
            setErrors(fieldErrors);
        } finally {
            setIsLoading(false);
        }
    };

    const onVerifyPress = async () => {
        if (!signUp) return;
        setIsLoading(true);
        setErrors({});
        try {
            const result = await signUp.attemptEmailAddressVerification({ code });
            if (result.status === "complete") {
                router.replace("/(root)/(tabs)" as any);
            }
        } catch (err: any) {
            const msg = err?.errors?.[0]?.longMessage ?? "Invalid code";
            setErrors({ code: msg });
        } finally {
            setIsLoading(false);
        }
    };

    const onResendCode = async () => {
        if (!signUp) return;
        try {
            await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
            alert("New code sent!");
        } catch (err: any) {
            alert(err.errors?.[0]?.longMessage ?? "Failed to resend code");
        }
    };

    if (pendingVerification) {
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
                    className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-2"
                    placeholder="Enter verification code"
                    placeholderTextColor="#9ca3af"
                    value={code}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                />
                {errors.code && (
                    <Text className="text-red-500 mb-4">{errors.code}</Text>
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

                <TouchableOpacity onPress={onResendCode} className="py-2 items-center">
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
                    Create account
                </Text>
                <Text className="text-gray-500 mb-8">Find your dream home today</Text>

                <View className="gap-3 mb-4">
                    <View className="flex-row gap-3">
                        <View className="flex-1">
                            <TextInput
                                className="border border-gray-300 rounded-xl px-4 py-3"
                                placeholder="First name"
                                placeholderTextColor="#9ca3af"
                                value={firstName}
                                onChangeText={setFirstName}
                                autoCapitalize="words"
                            />
                            {errors.firstName && (
                                <Text className="text-red-500 mt-1">{errors.firstName}</Text>
                            )}
                        </View>
                        <View className="flex-1">
                            <TextInput
                                className="border border-gray-300 rounded-xl px-4 py-3"
                                placeholder="Last name"
                                placeholderTextColor="#9ca3af"
                                value={lastName}
                                onChangeText={setLastName}
                                autoCapitalize="words"
                            />
                            {errors.lastName && (
                                <Text className="text-red-500 mt-1">{errors.lastName}</Text>
                            )}
                        </View>
                    </View>

                    <TextInput
                        className="border border-gray-300 rounded-xl px-4 py-3"
                        placeholder="Email"
                        placeholderTextColor="#9ca3af"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                    {errors.email && (
                        <Text className="text-red-500">{errors.email}</Text>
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
                        <Text className="text-red-500">{errors.password}</Text>
                    )}
                </View>

                <TouchableOpacity
                    onPress={onSignUpPress}
                    disabled={isLoading}
                    className="bg-blue-600 py-4 rounded-xl items-center mb-4"
                >
                    {isLoading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text className="text-white font-bold text-base">Sign Up</Text>
                    )}
                </TouchableOpacity>

                <View className="flex-row justify-center">
                    <Text className="text-gray-500"> Already have an account? </Text>
                    <Link href={"/sign-in"}>
                        <Text className="text-blue-600 font-semibold">Sign In</Text>
                    </Link>
                </View>

                <View nativeID="clerk-captcha" />
            </View>
        </ScrollView>
    );
}