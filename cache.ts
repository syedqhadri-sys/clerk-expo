import AsyncStorage from '@react-native-async-storage/async-storage'

export const tokenCache = {
    async getToken(key: string) {
        return AsyncStorage.getItem(key)
    },
    async saveToken(key: string, value: string) {
        await AsyncStorage.setItem(key, value)
    },
    async clearToken(key: string) {
        await AsyncStorage.removeItem(key)
    },
}